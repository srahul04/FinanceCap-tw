"use client";

import { useEffect, useRef, useState } from "react";
import Papa from "papaparse";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAppStore } from "@/store/useAppStore";
import { CandlestickChart } from "@/components/CandlestickChart";
import { generateSampleCsv } from "@/lib/data";
import { formatNumber, formatSigned, runParameterSweep, runStrategyBacktest } from "@/lib/math";
import { t } from "@/lib/i18n";
import type { BacktestResult, KBar, SweepRow } from "@/types/finance";

export default function StrategySimPage() {
  const {
    lang,
    theme,
    strategies,
    simTrades,
    eventLog,
    tmfLast,
    tmfBid,
    tmfAsk,
    quoteAgeSec,
    kbars,
    toggleStrategy,
    resetStrategyLedger,
  } = useAppStore();

  const text = t(lang);
  const [selectedStrat, setSelectedStrat] = useState<"trend_v12" | "ma_cross_demo">("trend_v12");
  const [csvText, setCsvText] = useState("");
  const [loadingBt, setLoadingBt] = useState(false);
  const [btResult, setBtResult] = useState<BacktestResult | null>(null);
  const [sweepRows, setSweepRows] = useState<SweepRow[]>([]);
  const logRef = useRef<HTMLDivElement | null>(null);

  // #05 Elastic overscroll on the live event log
  useEffect(() => {
    const el = logRef.current;
    if (!el) return;
    let startY = 0;
    let pulling = false;
    const onDown = (e: PointerEvent) => {
      if (el.scrollTop <= 0 || el.scrollTop + el.clientHeight >= el.scrollHeight - 1) {
        startY = e.clientY;
        pulling = true;
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!pulling) return;
      const clamped = Math.max(-36, Math.min(36, (e.clientY - startY) * 0.35));
      el.style.transition = "none";
      el.style.transform = `translateY(${clamped}px)`;
    };
    const onUp = () => {
      if (!pulling) return;
      pulling = false;
      el.style.transition = "transform 480ms cubic-bezier(0.34, 1.56, 0.64, 1)";
      el.style.transform = "translateY(0)";
    };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  const totalPos = strategies.reduce((s, st) => s + Math.abs(st.position), 0);

  const handleLoadSample = () => {
    setCsvText(generateSampleCsv(kbars));
  };

  const handleRunBacktest = () => {
    const raw = csvText.trim() || generateSampleCsv(kbars);
    if (!csvText.trim()) setCsvText(raw);

    setLoadingBt(true);
    setTimeout(() => {
      const cleaned = raw
        .split(/\r?\n/)
        .filter((line) => line.trim() && !line.trim().startsWith("#"))
        .join("\n");

      const parsed = Papa.parse<{
        datetime: string;
        open: string;
        high: string;
        low: string;
        close: string;
        volume: string;
      }>(cleaned, { header: true, skipEmptyLines: true });

      const bars: KBar[] = parsed.data
        .map((row, idx) => ({
          time: Math.floor(Date.parse(row.datetime) / 1000) || Math.floor(Date.now() / 1000) + idx * 60,
          open: Number(row.open),
          high: Number(row.high),
          low: Number(row.low),
          close: Number(row.close),
          volume: Number(row.volume) || 100,
        }))
        .filter((b) => Number.isFinite(b.open) && Number.isFinite(b.close));

      const finalBars = bars.length >= 20 ? bars : kbars;
      setBtResult(runStrategyBacktest(finalBars, selectedStrat));
      setSweepRows(runParameterSweep(finalBars));
      setLoadingBt(false);
    }, 320); // Smooth #03 skeleton transition
  };

  const handleExportCsv = () => {
    const rows = btResult?.trades ?? simTrades;
    const header = "id,strategy,side,qty,entry_time,entry_price,exit_time,exit_price,pnl,reason\n";
    const body = rows
      .map(
        (tr) =>
          `${tr.id},${tr.strategyId},${tr.side},${tr.qty},${tr.entryTime},${tr.entryPrice},${tr.exitTime},${tr.exitPrice},${tr.pnl},${tr.reasonEn}`
      )
      .join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `financecap_${selectedStrat}_trades.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Hard-locked SIM ONLY strip */}
      <div
        className="border-l-2 px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2"
        style={{
          borderColor: "var(--warn)",
          backgroundColor: "var(--warn-soft)",
        }}
      >
        <span className="font-medium">{text.simOnlyBanner}</span>
        <span className="num" style={{ color: "var(--fg-muted)" }}>
          TMF00 <strong style={{ color: "var(--fg)" }}>{formatNumber(tmfLast)}</strong> · {tmfBid}/{tmfAsk} · {text.quoteAge} {quoteAgeSec}s
        </span>
      </div>

      {/* Symmetrical Telemetry Row */}
      <section
        className="grid grid-cols-2 lg:grid-cols-4 border-y divide-y lg:divide-y-0 lg:divide-x"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="py-4 lg:pr-6" style={{ borderColor: "var(--border)" }}>
          <p className="text-xs" style={{ color: "var(--fg-muted)" }}>TMF00 Last</p>
          <p className="text-xl font-semibold num mt-1">{formatNumber(tmfLast)}</p>
        </div>
        <div className="py-4 px-4 lg:px-6" style={{ borderColor: "var(--border)" }}>
          <p className="text-xs" style={{ color: "var(--fg-muted)" }}>{text.quoteAge}</p>
          <p className="text-xl font-semibold num mt-1">{quoteAgeSec}s</p>
        </div>
        <div className="py-4 lg:px-6" style={{ borderColor: "var(--border)" }}>
          <p className="text-xs" style={{ color: "var(--fg-muted)" }}>{text.barsCollected}</p>
          <p className="text-xl font-semibold num mt-1">{kbars.length}</p>
        </div>
        <div className="py-4 px-4 lg:pl-6" style={{ borderColor: "var(--border)" }}>
          <p className="text-xs" style={{ color: "var(--fg-muted)" }}>{text.totalPos}</p>
          <p className="text-xl font-semibold num mt-1">{totalPos} / 10</p>
        </div>
      </section>

      {/* Chart + Strategy Controls */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-baseline justify-between border-b pb-2.5" style={{ borderColor: "var(--border)" }}>
            <h1 className="text-sm font-semibold">{text.kbarHeading}</h1>
            <span className="text-[11px]" style={{ color: "var(--fg-subtle)" }}>{text.kbarSub}</span>
          </div>
          <CandlestickChart bars={kbars} theme={theme} />
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: "var(--border)" }}>
            <h2 className="text-sm font-semibold">{text.stratHeading}</h2>
            <button
              type="button"
              onClick={resetStrategyLedger}
              className="text-xs underline opacity-75 hover:opacity-100"
            >
              {text.resetLedger}
            </button>
          </div>

          <div className="divide-y" style={{ borderColor: "var(--border)" }}>
            {strategies.map((st) => (
              <div key={st.id} className="py-3.5 space-y-1.5" style={{ borderColor: "var(--border)" }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium">{lang === "zh" ? st.nameZh : st.nameEn}</span>
                  <button
                    type="button"
                    onClick={() => toggleStrategy(st.id)}
                    className="px-2.5 py-0.5 text-[11px] border font-medium"
                    style={{
                      borderColor: st.enabled ? "var(--up)" : "var(--border-strong)",
                      color: st.enabled ? "var(--up)" : "var(--fg-muted)",
                    }}
                  >
                    {st.enabled ? "ON" : "OFF"}
                  </button>
                </div>
                <div className="flex items-center justify-between text-[11px] num" style={{ color: "var(--fg-muted)" }}>
                  <span>Pos: {st.position} {st.avgPrice ? `@ ${st.avgPrice}` : ""}</span>
                  <span style={{ color: st.realizedToday >= 0 ? "var(--up)" : "var(--down)" }}>
                    {formatSigned(st.realizedToday, 1)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-1">
            <h3 className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--fg-subtle)" }}>
              {text.eventLogHeading}
            </h3>
            <div
              ref={logRef}
              className="space-y-1 text-[11px] num max-h-40 overflow-y-auto select-none cursor-grab active:cursor-grabbing"
              style={{ color: "var(--fg-muted)" }}
            >
              {eventLog.map((line, i) => (
                <div key={i} className="truncate">{line}</div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CSV Backtester */}
      <section className="border-t pt-7 space-y-5" style={{ borderColor: "var(--border)" }}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold tracking-tight">{text.backtestHeading}</h2>
            <p className="text-xs mt-1" style={{ color: "var(--fg-muted)" }}>{text.backtestSub}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={selectedStrat}
              onChange={(e) => setSelectedStrat(e.target.value as typeof selectedStrat)}
              className="px-2.5 py-1.5 border outline-none cursor-pointer"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--fg)" }}
            >
              <option value="trend_v12">Trend Breakout v1.2 (trend_v12)</option>
              <option value="ma_cross_demo">MA Cross Demo (ma_cross_demo)</option>
            </select>
            <button
              type="button"
              onClick={handleLoadSample}
              className="px-3 py-1.5 border"
              style={{ borderColor: "var(--border)" }}
            >
              {text.loadSample}
            </button>
            <button
              type="button"
              onClick={handleRunBacktest}
              className="px-4 py-1.5 font-medium text-white"
              style={{ backgroundColor: "var(--accent)" }}
            >
              {text.runBacktest}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3 py-1.5 border"
              style={{ borderColor: "var(--border-strong)" }}
            >
              {text.exportCsv}
            </button>
          </div>
        </div>

        <textarea
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          rows={5}
          placeholder="# datetime,open,high,low,close,volume"
          className="w-full p-3 border bg-transparent num text-xs outline-none resize-y"
          style={{ borderColor: "var(--border)" }}
        />

        {loadingBt ? (
          /* #03 Skeleton Transition */
          <div className="space-y-3">
            <div className="h-14 w-full skeleton-shimmer" />
            <div className="h-48 w-full skeleton-shimmer" />
          </div>
        ) : btResult ? (
          <div className="space-y-5">
            <div
              className="grid grid-cols-2 lg:grid-cols-4 border-y divide-y lg:divide-y-0 lg:divide-x text-xs"
              style={{ borderColor: "var(--border)" }}
            >
              <div className="py-3.5 lg:pr-5" style={{ borderColor: "var(--border)" }}>
                <span style={{ color: "var(--fg-muted)" }}>Total PnL</span>
                <p
                  className="text-lg font-semibold num mt-1"
                  style={{ color: btResult.totalPnl >= 0 ? "var(--up)" : "var(--down)" }}
                >
                  {formatSigned(btResult.totalPnl, 1)}
                </p>
              </div>
              <div className="py-3.5 px-4 lg:px-5" style={{ borderColor: "var(--border)" }}>
                <span style={{ color: "var(--fg-muted)" }}>{text.winRate}</span>
                <p className="text-lg font-semibold num mt-1">{btResult.winRate}%</p>
              </div>
              <div className="py-3.5 lg:px-5" style={{ borderColor: "var(--border)" }}>
                <span style={{ color: "var(--fg-muted)" }}>{text.maxDd}</span>
                <p className="text-lg font-semibold num mt-1" style={{ color: "var(--down)" }}>
                  -{formatNumber(btResult.maxDrawdown, 1)}
                </p>
              </div>
              <div className="py-3.5 px-4 lg:pl-5" style={{ borderColor: "var(--border)" }}>
                <span style={{ color: "var(--fg-muted)" }}>{text.profitFactor}</span>
                <p className="text-lg font-semibold num mt-1">
                  {btResult.profitFactor}
                  <span className="ml-2 text-xs font-normal" style={{ color: "var(--fg-subtle)" }}>
                    SR {btResult.sharpeProxy} · SO {btResult.sortinoProxy}
                  </span>
                </p>
              </div>
            </div>

            <div className="w-full h-52">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={btResult.equityCurve} margin={{ top: 6, right: 12, bottom: 0, left: 0 }}>
                  <XAxis
                    dataKey="time"
                    tick={{ fill: theme === "dark" ? "#7c899b" : "#526072", fontSize: 10 }}
                    axisLine={{ stroke: theme === "dark" ? "#202838" : "#e2e7ee" }}
                    tickLine={false}
                    minTickGap={30}
                  />
                  <YAxis
                    tick={{ fill: theme === "dark" ? "#7c899b" : "#526072", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === "dark" ? "#111620" : "#ffffff",
                      borderColor: theme === "dark" ? "#2d384d" : "#cbd3df",
                      color: theme === "dark" ? "#e8edf5" : "#0f172a",
                      fontSize: 12,
                      borderRadius: 6,
                    }}
                    labelStyle={{ color: theme === "dark" ? "#e8edf5" : "#0f172a", fontWeight: 600 }}
                    itemStyle={{ color: theme === "dark" ? "#4c8dff" : "#0f62fe" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="equity"
                    stroke={theme === "dark" ? "#4c8dff" : "#0f62fe"}
                    fill={theme === "dark" ? "rgba(76,141,255,0.14)" : "rgba(15,98,254,0.10)"}
                    strokeWidth={1.8}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            {sweepRows.length > 0 && (
              <div className="border-t pt-4 space-y-2.5" style={{ borderColor: "var(--border)" }}>
                <h3 className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--fg-muted)" }}>
                  {lang === "zh" ? "參數掃描結果 (MA / 停損)" : "Parameter Sweep Grid (MA / Stop-Loss)"}
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs num">
                    <thead>
                      <tr className="border-b text-[11px]" style={{ borderColor: "var(--border)", color: "var(--fg-subtle)" }}>
                        <th className="text-left py-2 pr-3 font-medium">Fast / Slow / SL</th>
                        <th className="text-right py-2 px-3 font-medium">Trades</th>
                        <th className="text-right py-2 px-3 font-medium">Total PnL</th>
                        <th className="text-right py-2 px-3 font-medium">{text.winRate}</th>
                        <th className="text-right py-2 px-3 font-medium">{text.maxDd}</th>
                        <th className="text-right py-2 pl-3 font-medium">Sharpe</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                      {sweepRows.map((row, idx) => (
                        <tr key={idx} style={{ borderColor: "var(--border)" }}>
                          <td className="py-2 pr-3">{row.fast} / {row.slow} / {row.stopLoss}pts</td>
                          <td className="py-2 px-3 text-right">{row.trades}</td>
                          <td className="py-2 px-3 text-right font-medium" style={{ color: row.totalPnl >= 0 ? "var(--up)" : "var(--down)" }}>
                            {formatSigned(row.totalPnl, 1)}
                          </td>
                          <td className="py-2 px-3 text-right">{row.winRate}%</td>
                          <td className="py-2 px-3 text-right" style={{ color: "var(--down)" }}>-{formatNumber(row.maxDrawdown, 1)}</td>
                          <td className="py-2 pl-3 text-right">{row.sharpeProxy}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </section>
    </div>
  );
}
