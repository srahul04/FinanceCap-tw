import type { ArbDirection, ArbRow, BacktestResult, KBar, PairQuote, SimTrade, SweepRow } from "@/types/finance";

// Simplified Taiwan equity/futures round-trip transaction cost assumptions
const STOCK_FEE_RATE = 0.001425 * 0.6; // ~60% broker discount
const STOCK_TAX_RATE = 0.003; // securities transaction tax (sell leg)
const FUT_FEE_PER_LOT = 40; // TWD per side
const FUT_TAX_RATE = 0.00002; // TAIFEX stock futures tax per side
const FUT_MARGIN_RATE = 0.135; // approx initial margin %
const FINANCING_RATE = 0.021; // approx TWD annual risk-free / carry rate (2.1%)

export function computeArbRows(quotes: PairQuote[], duplicateEnabled = false): ArbRow[] {
  const sigMap = new Map<string, string[]>();
  for (const q of quotes) {
    const key = `${q.spotBid}|${q.spotAsk}|${q.futBid}|${q.futAsk}`;
    const list = sigMap.get(key) ?? [];
    list.push(q.code);
    sigMap.set(key, list);
  }

  return quotes.map((q) => {
    const spotLast = +((q.spotBid + q.spotAsk) / 2).toFixed(2);
    const futLast = +((q.futBid + q.futAsk) / 2).toFixed(2);
    const lastBasis = +(futLast - spotLast).toFixed(2);
    const basisPct = spotLast > 0 ? +((lastBasis / spotLast) * 100).toFixed(2) : 0;

    // Executable basis (top-of-book):
    // Reverse arb (空現+多期): sell spotBid, buy futAsk -> spotBid - futAsk
    // Forward arb (多現+空期): buy spotAsk, sell futBid -> futBid - spotAsk
    const revExec = q.spotBid - q.futAsk;
    const fwdExec = q.futBid - q.spotAsk;

    let direction: ArbDirection = "rev";
    let execBasis = +revExec.toFixed(2);
    if (fwdExec > revExec) {
      direction = "fwd";
      execBasis = +fwdExec.toFixed(2);
    }

    const grossPerLot = Math.round(execBasis * q.multiplier);
    const stockNotional = (direction === "rev" ? q.spotBid : q.spotAsk) * q.multiplier;
    const futNotional = (direction === "rev" ? q.futAsk : q.futBid) * q.multiplier;

    const spotFee = Math.round(stockNotional * STOCK_FEE_RATE * 2);
    const spotTax = Math.round(stockNotional * STOCK_TAX_RATE);
    const futFee = FUT_FEE_PER_LOT * 2;
    const futTax = Math.round(futNotional * FUT_TAX_RATE * 2);
    const totalCost = spotFee + spotTax + futFee + futTax;

    const netPerLot = grossPerLot - totalCost;
    const marginEst = Math.round(futNotional * FUT_MARGIN_RATE);
    const netPct = marginEst > 0 ? +((netPerLot / marginEst) * 100).toFixed(2) : 0;
    const annualizedPct =
      q.daysToExpiry > 0 ? +((netPct * 365) / q.daysToExpiry).toFixed(1) : 0;

    // Cost-of-carry theoretical futures fair value: F* = S * (1 + r * T / 365)
    const fairValue = +(spotLast * (1 + (FINANCING_RATE * q.daysToExpiry) / 365)).toFixed(2);
    const mispricing = +(futLast - fairValue).toFixed(2);
    const breakEvenBasis = q.multiplier > 0 ? +(totalCost / q.multiplier).toFixed(2) : 0;

    const shortGap = q.marginBalance - q.shortBalance;
    const marginShortRatio =
      q.marginBalance > 0 ? +((q.shortBalance / q.marginBalance) * 100).toFixed(1) : 0;

    const sig = `${q.spotBid}|${q.spotAsk}|${q.futBid}|${q.futAsk}`;
    const dups = (sigMap.get(sig) ?? []).filter((c) => c !== q.code);
    let duplicateWarningWith: string | null = dups.length > 0 ? dups.join(", ") : null;

    if (duplicateEnabled && q.code === "3324") duplicateWarningWith = "6770";
    if (duplicateEnabled && q.code === "6770") duplicateWarningWith = "3324";

    return {
      ...q,
      spotLast,
      futLast,
      lastBasis,
      basisPct,
      execBasis,
      direction,
      grossPerLot,
      spotFee,
      spotTax,
      futFee,
      futTax,
      totalCost,
      netPerLot,
      netPct,
      annualizedPct,
      fairValue,
      mispricing,
      breakEvenBasis,
      marginEst,
      shortGap,
      marginShortRatio,
      duplicateWarningWith,
    };
  });
}

export function formatSigned(val: number, decimals = 0): string {
  const prefix = val > 0 ? "+" : "";
  return `${prefix}${val.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatNumber(val: number, decimals = 0): string {
  return val.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

// Deterministic rule-based backtester (MA Cross or Trend Breakout)
export function runStrategyBacktest(
  bars: KBar[],
  strategy: "trend_v12" | "ma_cross_demo"
): BacktestResult {
  const trades: SimTrade[] = [];
  const equityCurve: { idx: number; time: string; equity: number }[] = [];

  let equity = 0;
  let peak = 0;
  let maxDd = 0;
  let pos: { side: "LONG" | "SHORT"; price: number; time: string } | null = null;
  const stopLossPts = strategy === "trend_v12" ? 80 : 60;

  const sma = (endIdx: number, len: number) => {
    if (endIdx + 1 < len) return null;
    let sum = 0;
    for (let i = endIdx - len + 1; i <= endIdx; i++) sum += bars[i].close;
    return sum / len;
  };

  for (let i = 0; i < bars.length; i++) {
    const b = bars[i];
    const label = new Date(b.time * 1000).toTimeString().slice(0, 5);

    if (pos) {
      const diff = pos.side === "LONG" ? b.close - pos.price : pos.price - b.close;
      if (diff <= -stopLossPts) {
        const pnl = +((diff * 10) - 35).toFixed(1);
        equity = +(equity + pnl).toFixed(1);
        trades.push({
          id: `BT-${trades.length + 1}`,
          strategyId: strategy,
          side: pos.side,
          qty: 1,
          entryTime: pos.time,
          entryPrice: pos.price,
          exitTime: label,
          exitPrice: b.close,
          pnl,
          reasonZh: `停損${stopLossPts}點`,
          reasonEn: `Stop-loss ${stopLossPts}pts`,
        });
        pos = null;
      }
    }

    const fast = sma(i, strategy === "trend_v12" ? 5 : 4);
    const slow = sma(i, strategy === "trend_v12" ? 14 : 10);
    const prevFast = sma(i - 1, strategy === "trend_v12" ? 5 : 4);
    const prevSlow = sma(i - 1, strategy === "trend_v12" ? 14 : 10);

    if (fast !== null && slow !== null && prevFast !== null && prevSlow !== null) {
      const crossUp = prevFast <= prevSlow && fast > slow;
      const crossDown = prevFast >= prevSlow && fast < slow;

      if (crossUp) {
        if (pos?.side === "SHORT") {
          const pnl = +(((pos.price - b.close) * 10) - 35).toFixed(1);
          equity = +(equity + pnl).toFixed(1);
          trades.push({
            id: `BT-${trades.length + 1}`,
            strategyId: strategy,
            side: "SHORT",
            qty: 1,
            entryTime: pos.time,
            entryPrice: pos.price,
            exitTime: label,
            exitPrice: b.close,
            pnl,
            reasonZh: "訊號出場",
            reasonEn: "Signal Exit",
          });
          pos = null;
        }
        if (!pos) pos = { side: "LONG", price: b.close, time: label };
      } else if (crossDown) {
        if (pos?.side === "LONG") {
          const pnl = +(((b.close - pos.price) * 10) - 35).toFixed(1);
          equity = +(equity + pnl).toFixed(1);
          trades.push({
            id: `BT-${trades.length + 1}`,
            strategyId: strategy,
            side: "LONG",
            qty: 1,
            entryTime: pos.time,
            entryPrice: pos.price,
            exitTime: label,
            exitPrice: b.close,
            pnl,
            reasonZh: "訊號出場",
            reasonEn: "Signal Exit",
          });
          pos = null;
        }
        if (!pos) pos = { side: "SHORT", price: b.close, time: label };
      }
    }

    if (equity > peak) peak = equity;
    const dd = peak - equity;
    if (dd > maxDd) maxDd = dd;

    equityCurve.push({ idx: i, time: label, equity });
  }

  const wins = trades.filter((tr) => tr.pnl > 0);
  const losses = trades.filter((tr) => tr.pnl <= 0);
  const grossWin = wins.reduce((s, tr) => s + tr.pnl, 0);
  const grossLoss = Math.abs(losses.reduce((s, tr) => s + tr.pnl, 0));

  const rets = trades.map((tr) => tr.pnl);
  const mean = rets.length > 0 ? rets.reduce((a, b) => a + b, 0) / rets.length : 0;
  const variance =
    rets.length > 1
      ? rets.reduce((s, r) => s + (r - mean) ** 2, 0) / (rets.length - 1)
      : 0;
  const std = Math.sqrt(variance);
  const downRets = rets.filter((r) => r < 0);
  const downStd =
    downRets.length > 0
      ? Math.sqrt(downRets.reduce((s, r) => s + r ** 2, 0) / downRets.length)
      : 0;

  return {
    trades,
    equityCurve,
    totalPnl: +equity.toFixed(1),
    winRate: trades.length > 0 ? +((wins.length / trades.length) * 100).toFixed(1) : 0,
    maxDrawdown: +maxDd.toFixed(1),
    profitFactor: grossLoss > 0 ? +(grossWin / grossLoss).toFixed(2) : grossWin > 0 ? 9.99 : 0,
    sharpeProxy: std > 0 ? +((mean / std) * Math.sqrt(rets.length)).toFixed(2) : 0,
    sortinoProxy: downStd > 0 ? +((mean / downStd) * Math.sqrt(rets.length)).toFixed(2) : 0,
  };
}

export function runParameterSweep(bars: KBar[]): SweepRow[] {
  const combos: Array<[number, number, number]> = [
    [3, 10, 60],
    [4, 12, 60],
    [5, 14, 80],
    [6, 18, 80],
    [8, 20, 100],
  ];

  return combos
    .map(([fast, slow, stopLoss]) => {
      let equity = 0;
      let peak = 0;
      let maxDd = 0;
      const rets: number[] = [];
      let pos: { side: "LONG" | "SHORT"; price: number } | null = null;

      const sma = (endIdx: number, len: number) => {
        if (endIdx + 1 < len) return null;
        let sum = 0;
        for (let i = endIdx - len + 1; i <= endIdx; i++) sum += bars[i].close;
        return sum / len;
      };

      for (let i = 0; i < bars.length; i++) {
        const b = bars[i];
        if (pos) {
          const diff = pos.side === "LONG" ? b.close - pos.price : pos.price - b.close;
          if (diff <= -stopLoss) {
            const pnl = +(diff * 10 - 35).toFixed(1);
            equity += pnl;
            rets.push(pnl);
            pos = null;
          }
        }
        const f = sma(i, fast);
        const s = sma(i, slow);
        const pf = sma(i - 1, fast);
        const ps = sma(i - 1, slow);
        if (f !== null && s !== null && pf !== null && ps !== null) {
          if (pf <= ps && f > s) {
            if (pos?.side === "SHORT") {
              const pnl = +((pos.price - b.close) * 10 - 35).toFixed(1);
              equity += pnl;
              rets.push(pnl);
              pos = null;
            }
            if (!pos) pos = { side: "LONG", price: b.close };
          } else if (pf >= ps && f < s) {
            if (pos?.side === "LONG") {
              const pnl = +((b.close - pos.price) * 10 - 35).toFixed(1);
              equity += pnl;
              rets.push(pnl);
              pos = null;
            }
            if (!pos) pos = { side: "SHORT", price: b.close };
          }
        }
        if (equity > peak) peak = equity;
        if (peak - equity > maxDd) maxDd = peak - equity;
      }

      const wins = rets.filter((r) => r > 0).length;
      const mean = rets.length > 0 ? rets.reduce((a, b) => a + b, 0) / rets.length : 0;
      const std =
        rets.length > 1
          ? Math.sqrt(rets.reduce((s, r) => s + (r - mean) ** 2, 0) / (rets.length - 1))
          : 0;

      return {
        fast,
        slow,
        stopLoss,
        trades: rets.length,
        totalPnl: +equity.toFixed(1),
        winRate: rets.length > 0 ? +((wins / rets.length) * 100).toFixed(1) : 0,
        maxDrawdown: +maxDd.toFixed(1),
        sharpeProxy: std > 0 ? +((mean / std) * Math.sqrt(rets.length)).toFixed(2) : 0,
      };
    })
    .sort((a, b) => b.totalPnl - a.totalPnl);
}
