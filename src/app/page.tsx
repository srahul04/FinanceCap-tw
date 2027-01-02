"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, ArrowDownUp, CheckCircle2, FileDown, Layers, Search, Trash2, X } from "lucide-react";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAppStore } from "@/store/useAppStore";
import { computeArbRows, formatNumber, formatSigned } from "@/lib/math";
import { t } from "@/lib/i18n";
import type { ArbRow } from "@/types/finance";
import { HoldButton } from "@/components/HoldButton";

type SortKey = "annualizedPct" | "netPerLot" | "execBasis" | "mispricing" | "marginEst";
type FilterKey = "all" | "pos" | "warn" | "tech" | "fin" | "ship";

const FIN_CODES = new Set(["2881", "2882", "2891", "2886", "2884", "2890"]);
const SHIP_CODES = new Set(["2603", "2609", "2615"]);
const TELECOM_CODES = new Set(["2412", "3045"]);

export default function ArbTerminalPage() {
  const {
    lang,
    theme,
    quotes,
    scenario,
    lots,
    killSwitch,
    dataSource,
    maxDailyLossCap,
    lastSyncNote,
    orders,
    checks,
    privacyMode,
    isLoggedIn,
    userName,
    lastFlashedCode,
    lastFlashDir,
    setLots,
    setMaxDailyLossCap,
    syncTwseEod,
    placeSimOrder,
    removeSimOrder,
    clearSimOrders,
    flattenAllSim,
  } = useAppStore();

  const text = t(lang);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [sortKey, setSortKey] = useState<SortKey>("annualizedPct");
  const [sortDesc, setSortDesc] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [confirmRow, setConfirmRow] = useState<ArbRow | null>(null);
  const [detailRow, setDetailRow] = useState<ArbRow | null>(null);
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setConfirmRow(null);
        setDetailRow(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const rows = useMemo(
    () => computeArbRows(quotes, scenario === "dup"),
    [quotes, scenario]
  );

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows
      .filter((r) => {
        if (q && !`${r.code} ${r.nameZh} ${r.nameEn} ${r.futCode}`.toLowerCase().includes(q)) {
          return false;
        }
        if (filter === "pos") return r.netPerLot > 0;
        if (filter === "warn") return r.marginStatus !== "normal" || Boolean(r.duplicateWarningWith);
        if (filter === "fin") return FIN_CODES.has(r.code);
        if (filter === "ship") return SHIP_CODES.has(r.code);
        if (filter === "tech") return !FIN_CODES.has(r.code) && !SHIP_CODES.has(r.code) && !TELECOM_CODES.has(r.code);
        return true;
      })
      .sort((a, b) => {
        const diff = a[sortKey] - b[sortKey];
        return sortDesc ? -diff : diff;
      });
  }, [rows, query, filter, sortKey, sortDesc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDesc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortDesc(true);
    }
  };

  const simRealizedTotal = orders.reduce((s, o) => s + o.estNetPnl, 0);
  const estMarginUsed = orders.reduce((s, o) => {
    const matched = rows.find((r) => r.code === o.code);
    return s + (matched ? matched.marginEst * o.qty : 0);
  }, 0);
  const positiveArbRows = rows.filter((r) => r.netPerLot > 0);
  const avgPosAnn =
    positiveArbRows.length > 0
      ? +(positiveArbRows.reduce((s, r) => s + r.annualizedPct, 0) / positiveArbRows.length).toFixed(1)
      : 0;
  const bestAnn = rows.reduce((m, r) => Math.max(m, r.annualizedPct), -999);
  const bestRow = rows.find((r) => r.annualizedPct === bestAnn);
  const passedChecks = checks.filter((c) => c.passed).length;

  const chartData = [...rows]
    .sort((a, b) => b.annualizedPct - a.annualizedPct)
    .slice(0, 10)
    .map((r) => ({
      name: r.code,
      ann: r.annualizedPct,
    }));

  const handleSyncTwse = async () => {
    setSyncing(true);
    await syncTwseEod();
    setSyncing(false);
  };

  const handleConfirm = () => {
    if (!confirmRow || killSwitch) return;
    const symLabel = `${confirmRow.code} ${confirmRow.futCode}`;
    placeSimOrder({
      sym: symLabel,
      code: confirmRow.code,
      direction: confirmRow.direction,
      qty: lots,
      execBasis: confirmRow.execBasis,
      estNetPnl: confirmRow.netPerLot * lots,
    });
    setConfirmRow(null);
    setDetailRow(null);
    setToast(lang === "zh" ? `模擬委託已成交：${symLabel} x${lots}` : `SIM filled: ${symLabel} x${lots}`);
    setTimeout(() => setToast(null), 2600);
  };

  const toggleOrderSelect = (id: string) => {
    setSelectedOrders((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkRemove = () => {
    selectedOrders.forEach((id) => removeSimOrder(id));
    setSelectedOrders([]);
  };

  const handleDownloadPdfReport = () => {
    const targetOrders =
      selectedOrders.length > 0
        ? orders.filter((o) => selectedOrders.includes(o.id))
        : orders;
    if (targetOrders.length === 0) return;

    const totalNet = targetOrders.reduce((s, o) => s + o.estNetPnl, 0);
    const totalLots = targetOrders.reduce((s, o) => s + o.qty, 0);
    const stamp = new Date().toLocaleString();

    const rowsHtml = targetOrders
      .map((o) => {
        const match = rows.find((r) => r.code === o.code);
        const gross = match ? match.grossPerLot * o.qty : o.estNetPnl;
        const fees = match ? match.totalCost * o.qty : 0;
        const margin = match ? match.marginEst * o.qty : 0;
        const fv = match ? match.fairValue.toFixed(2) : "-";
        return `
          <tr>
            <td>${o.time}</td>
            <td><strong>${o.sym}</strong></td>
            <td>${o.direction === "rev" ? "Rev (Short Spot + Long Fut)" : "Fwd (Long Spot + Short Fut)"}</td>
            <td class="r">${o.qty}</td>
            <td class="r">${o.execBasis.toFixed(2)}</td>
            <td class="r">${fv}</td>
            <td class="r">${gross.toLocaleString()}</td>
            <td class="r">-${fees.toLocaleString()}</td>
            <td class="r"><strong>${o.estNetPnl >= 0 ? "+" : ""}${o.estNetPnl.toLocaleString()}</strong></td>
            <td class="r">${margin.toLocaleString()}</td>
          </tr>`;
      })
      .join("");

    const win = window.open("", "_blank", "width=1024,height=760");
    if (!win) return;
    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>FinanceCap-tw Technical Simulation Report</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #0f172a; margin: 36px; font-size: 12px; }
    .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 18px; }
    .badge { display: inline-block; padding: 3px 8px; background: #fef3c7; color: #92400e; border: 1px solid #f59e0b; font-size: 10px; font-weight: 700; letter-spacing: 0.04em; }
    .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; border-bottom: 1px solid #cbd5e1; padding-bottom: 14px; }
    .kpi label { font-size: 10px; color: #64748b; text-transform: uppercase; }
    .kpi div { font-size: 16px; font-weight: 700; font-family: ui-monospace, monospace; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th, td { padding: 7px 6px; border-bottom: 1px solid #e2e8f0; text-align: left; }
    th { background: #f8fafc; font-size: 10px; text-transform: uppercase; color: #475569; }
    .r { text-align: right; font-family: ui-monospace, monospace; }
    .foot { margin-top: 24px; font-size: 10px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 10px; }
    @media print { .noprint { display: none; } }
  </style>
</head>
<body>
  <div class="top">
    <div>
      <h1 style="margin:0;font-size:20px;">FinanceCap-tw</h1>
      <div style="color:#475569;margin-top:2px;">Simulated Arbitrage Technical Report</div>
    </div>
    <div style="text-align:right;">
      <span class="badge">SIMULATED DATA - NOT REAL EXECUTION</span>
      <div style="margin-top:6px;font-size:10px;color:#64748b;">Generated: ${stamp}</div>
    </div>
  </div>

  <div class="kpis">
    <div class="kpi"><label>Orders Included</label><div>${targetOrders.length}</div></div>
    <div class="kpi"><label>Total Lots</label><div>${totalLots}</div></div>
    <div class="kpi"><label>Total Est. Net PnL</label><div>${totalNet >= 0 ? "+" : ""}${totalNet.toLocaleString()} TWD</div></div>
    <div class="kpi"><label>Data Source</label><div>${dataSource}</div></div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Time</th><th>Contract</th><th>Direction</th><th class="r">Lots</th><th class="r">Exec Basis</th>
        <th class="r">Fair (F*)</th><th class="r">Gross (TWD)</th><th class="r">Fees/Tax</th><th class="r">Net PnL</th><th class="r">Margin</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>

  <div class="foot">
    <strong>Disclaimer:</strong> All orders, fills, and profit/loss metrics in this report are simulated client-side calculations for academic demonstration only.
    No real brokerage orders were transmitted. Live trading remains locked behind local <code>--skcom-check</code> verification.
  </div>
  <div class="noprint" style="margin-top:16px;text-align:right;">
    <button onclick="window.print()" style="padding:8px 16px;background:#0f62fe;color:#fff;border:none;cursor:pointer;font-weight:600;">Save as PDF / Print</button>
  </div>
</body>
</html>`);
    win.document.close();
    setTimeout(() => win.print(), 250);
  };

  const filterTabs: Array<{ key: FilterKey; label: string }> = [
    { key: "all", label: `${text.filterAll} (${rows.length})` },
    { key: "pos", label: `${text.filterPos} (${positiveArbRows.length})` },
    { key: "tech", label: lang === "zh" ? "科技" : "Tech" },
    { key: "fin", label: lang === "zh" ? "金融" : "Financials" },
    { key: "ship", label: lang === "zh" ? "航運" : "Shipping" },
    { key: "warn", label: text.filterWarn },
  ];

  const liveDetail = detailRow ? rows.find((r) => r.id === detailRow.id) ?? detailRow : null;

  return (
    <div className="space-y-7">
      {/* Personalized welcome banner after sign-in */}
      {isLoggedIn && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 py-2.5 px-4 border text-xs"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
        >
          <div className="flex items-center gap-3">
            <span
              className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[11px] font-bold text-white shrink-0"
              style={{ backgroundColor: "var(--accent)" }}
            >
              RS
            </span>
            <div>
              <span className="font-semibold">{lang === "zh" ? `歡迎回來，${userName}` : `Welcome back, ${userName}`}</span>
              <span className="ml-2 num text-[11px]" style={{ color: "var(--fg-subtle)" }}>
                FC-TW-008421 · SIM Verified
              </span>
            </div>
          </div>
          <span className="text-[11px]" style={{ color: "var(--up)" }}>
            ● {lang === "zh" ? "模擬帳戶連線中" : "Arbitrage SIM Active"}
          </span>
        </div>
      )}

      {/* Institutional KPI Strip */}
      <section
        className="grid grid-cols-2 lg:grid-cols-5 border-y divide-y lg:divide-y-0 lg:divide-x"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="py-4 lg:pr-5" style={{ borderColor: "var(--border)" }}>
          <p className="text-[11px] uppercase tracking-wide" style={{ color: "var(--fg-subtle)" }}>
            {text.kpiSimRealized}
          </p>
          <p
            className="text-xl font-semibold num mt-1 tracking-tight"
            style={{ color: simRealizedTotal >= 0 ? "var(--up)" : "var(--down)" }}
          >
            {privacyMode ? "••••••" : formatSigned(simRealizedTotal)}
          </p>
          <p className="text-[11px] num mt-0.5" style={{ color: "var(--fg-subtle)" }}>
            SIM · {orders.length} fills
          </p>
        </div>

        <div className="py-4 px-4 lg:px-5" style={{ borderColor: "var(--border)" }}>
          <p className="text-[11px] uppercase tracking-wide" style={{ color: "var(--fg-subtle)" }}>
            {lang === "zh" ? "正套利標的" : "Arb Candidates"}
          </p>
          <p className="text-xl font-semibold num mt-1 tracking-tight">
            {positiveArbRows.length} <span className="text-xs font-normal" style={{ color: "var(--fg-subtle)" }}>/ {rows.length}</span>
          </p>
          <p className="text-[11px] num mt-0.5" style={{ color: "var(--up)" }}>
            Avg +{avgPosAnn}% ann.
          </p>
        </div>

        <div className="py-4 lg:px-5" style={{ borderColor: "var(--border)" }}>
          <p className="text-[11px] uppercase tracking-wide" style={{ color: "var(--fg-subtle)" }}>
            {text.kpiBestAnn}
          </p>
          <p
            className="text-xl font-semibold num mt-1 tracking-tight"
            style={{ color: bestAnn >= 0 ? "var(--up)" : "var(--down)" }}
          >
            {formatSigned(bestAnn, 1)}%
          </p>
          <p className="text-[11px] num mt-0.5" style={{ color: "var(--fg-subtle)" }}>
            {bestRow ? `${bestRow.code} ${bestRow.futCode}` : "—"}
          </p>
        </div>

        <div className="py-4 px-4 lg:px-5" style={{ borderColor: "var(--border)" }}>
          <p className="text-[11px] uppercase tracking-wide" style={{ color: "var(--fg-subtle)" }}>
            {text.kpiLiveLedger}
          </p>
          <p className="text-xl font-semibold num mt-1 tracking-tight">0</p>
          <p className="text-[11px] mt-0.5" style={{ color: "var(--down)" }}>
            {text.lockedNote}
          </p>
        </div>

        <div className="py-4 col-span-2 lg:col-span-1 lg:pl-5" style={{ borderColor: "var(--border)" }}>
          <p className="text-[11px] uppercase tracking-wide" style={{ color: "var(--fg-subtle)" }}>
            {text.kpiPreflight}
          </p>
          <p className="text-xl font-semibold num mt-1 tracking-tight" style={{ color: "var(--warn)" }}>
            {passedChecks} / 5
          </p>
          <p className="text-[11px] num mt-0.5" style={{ color: "var(--fg-subtle)" }}>
            {killSwitch ? text.killActive : dataSource}
          </p>
        </div>
      </section>

      {/* Main Arbitrage Scanner */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">{text.arbHeading}</h1>
            <p className="text-xs mt-1" style={{ color: "var(--fg-muted)" }}>
              {lang === "zh"
                ? "涵蓋 30 檔台灣權值與熱門股期 · 點擊任一列檢視完整費用拆解與理論價差 (F*)"
                : "30 Taiwan equities & single-stock futures · Click any row for full TWD fee waterfall & fair value (F*)"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="relative">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: "var(--fg-subtle)" }} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={text.searchPlaceholder}
                className="pl-8 pr-3 py-1.5 border bg-transparent outline-none w-44"
                style={{ borderColor: "var(--border)" }}
              />
            </div>

            <label className="inline-flex items-center gap-1.5 pl-1">
              <span style={{ color: "var(--fg-muted)" }}>{text.lotsLabel}</span>
              <input
                type="number"
                min={1}
                max={50}
                value={lots}
                onChange={(e) => setLots(Number(e.target.value) || 1)}
                className="w-14 px-2 py-1.5 border bg-transparent num outline-none"
                style={{ borderColor: "var(--border)" }}
              />
            </label>

            <button
              type="button"
              onClick={handleSyncTwse}
              disabled={syncing}
              className="px-3 py-1.5 border text-xs transition-colors disabled:opacity-50"
              style={{ borderColor: "var(--border)", color: "var(--accent)" }}
            >
              {syncing ? "Syncing..." : dataSource === "TWSE-EOD" ? "TWSE-EOD ✓" : "Sync TWSE EOD"}
            </button>

            <button
              type="button"
              onClick={flattenAllSim}
              className="px-3 py-1.5 border text-xs transition-colors"
              style={{ borderColor: "var(--border-strong)" }}
            >
              {text.flattenAll}
            </button>
          </div>
        </div>

        {/* Sector Tabs + Margin/Circuit Breaker Bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 py-2 border-y text-xs"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex flex-wrap items-center gap-1">
            {filterTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className="px-2.5 py-1 text-xs transition-colors border"
                style={{
                  borderColor: filter === tab.key ? "var(--border-strong)" : "transparent",
                  backgroundColor: filter === tab.key ? "var(--surface-subtle)" : "transparent",
                  color: filter === tab.key ? "var(--fg)" : "var(--fg-muted)",
                  fontWeight: filter === tab.key ? 600 : 400,
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 num text-[11px]" style={{ color: "var(--fg-muted)" }}>
            <span>
              Margin: <strong style={{ color: "var(--fg)" }}>{formatNumber(estMarginUsed)}</strong> TWD
            </span>
            <label className="inline-flex items-center gap-1.5">
              <span>Loss Cap:</span>
              <input
                type="number"
                step={5000}
                min={5000}
                value={maxDailyLossCap}
                onChange={(e) => setMaxDailyLossCap(Number(e.target.value) || 25000)}
                className="w-20 px-1.5 py-0.5 border bg-transparent outline-none"
                style={{ borderColor: "var(--border)" }}
              />
            </label>
            {lastSyncNote && <span style={{ color: "var(--up)" }}>{lastSyncNote}</span>}
          </div>
        </div>

        {/* Sortable Open-Canvas Table */}
        <div className="overflow-x-auto max-h-[520px] overflow-y-auto border-b" style={{ borderColor: "var(--border)" }}>
          <table className="w-full text-xs border-collapse">
            <thead className="sticky top-0 z-10" style={{ backgroundColor: "var(--bg)" }}>
              <tr
                className="border-b text-[11px] uppercase tracking-wide"
                style={{ borderColor: "var(--border)", color: "var(--fg-subtle)" }}
              >
                <th className="text-left py-2.5 pr-4 font-medium">{text.colSymbol}</th>
                <th className="text-right py-2.5 px-2.5 font-medium">{text.colSpot}</th>
                <th className="text-right py-2.5 px-2.5 font-medium">{text.colFut}</th>
                <th className="text-right py-2.5 px-2.5 font-medium">
                  <button type="button" onClick={() => toggleSort("execBasis")} className="inline-flex items-center gap-1 hover:text-[var(--fg)]">
                    {text.colExecBasis}
                    <ArrowDownUp size={10} />
                  </button>
                </th>
                <th className="text-right py-2.5 px-2.5 font-medium hidden xl:table-cell">
                  <button type="button" onClick={() => toggleSort("mispricing")} className="inline-flex items-center gap-1 hover:text-[var(--fg)]">
                    F−F*
                    <ArrowDownUp size={10} />
                  </button>
                </th>
                <th className="text-left py-2.5 px-2.5 font-medium hidden lg:table-cell">{text.colDir}</th>
                <th className="text-right py-2.5 px-2.5 font-medium">
                  <button type="button" onClick={() => toggleSort("netPerLot")} className="inline-flex items-center gap-1 hover:text-[var(--fg)]">
                    {text.colNet}
                    <ArrowDownUp size={10} />
                  </button>
                </th>
                <th className="text-right py-2.5 px-2.5 font-medium">
                  <button type="button" onClick={() => toggleSort("annualizedPct")} className="inline-flex items-center gap-1 hover:text-[var(--fg)]">
                    {text.colAnn}
                    <ArrowDownUp size={10} />
                  </button>
                </th>
                <th className="text-right py-2.5 px-2.5 font-medium hidden xl:table-cell">
                  <button type="button" onClick={() => toggleSort("marginEst")} className="inline-flex items-center gap-1 hover:text-[var(--fg)]">
                    {text.colMargin}
                    <ArrowDownUp size={10} />
                  </button>
                </th>
                <th className="text-left py-2.5 px-2.5 font-medium hidden md:table-cell">{text.colNote}</th>
                <th className="text-right py-2.5 pl-2.5 font-medium">{text.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
              {filteredRows.map((row) => {
                const flashed = lastFlashedCode === row.code;
                const flashCls = flashed ? (lastFlashDir === "up" ? "tick-up" : "tick-down") : "";
                const netScaled = row.netPerLot * lots;
                const squeezeHit = scenario === "squeeze" && row.marginStatus === "halt_short";
                return (
                  <tr
                    key={row.id}
                    onClick={() => setDetailRow(row)}
                    className={`cursor-pointer transition-colors hover:bg-[var(--surface-subtle)] ${flashCls}`}
                    style={{ borderColor: "var(--border)" }}
                  >
                    <td className="py-2.5 pr-4 whitespace-nowrap">
                      <div className="font-medium">
                        {row.code} {lang === "zh" ? row.nameZh : row.nameEn}
                      </div>
                      <div className="num text-[10px]" style={{ color: "var(--fg-subtle)" }}>
                        {row.futCode} {row.isMini ? "· 100sh" : ""}
                      </div>
                    </td>
                    <td className="py-2.5 px-2.5 text-right num whitespace-nowrap">
                      {formatNumber(row.spotBid, 1)} / {formatNumber(row.spotAsk, 1)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right num whitespace-nowrap">
                      {formatNumber(row.futBid, 1)} / {formatNumber(row.futAsk, 1)}
                    </td>
                    <td
                      className="py-2.5 px-2.5 text-right num font-semibold whitespace-nowrap"
                      style={{ color: row.execBasis >= 0 ? "var(--up)" : "var(--down)" }}
                    >
                      {formatSigned(row.execBasis, 2)}
                    </td>
                    <td
                      className="py-2.5 px-2.5 text-right num whitespace-nowrap hidden xl:table-cell"
                      style={{ color: Math.abs(row.mispricing) >= 1 ? "var(--warn)" : "var(--fg-muted)" }}
                    >
                      {formatSigned(row.mispricing, 2)}
                    </td>
                    <td className="py-2.5 px-2.5 whitespace-nowrap hidden lg:table-cell" style={{ color: "var(--fg-muted)" }}>
                      {row.direction === "rev" ? text.dirRev : text.dirFwd}
                    </td>
                    <td
                      className="py-2.5 px-2.5 text-right num font-semibold whitespace-nowrap"
                      style={{ color: netScaled >= 0 ? "var(--up)" : "var(--down)" }}
                    >
                      {formatSigned(netScaled)}
                    </td>
                    <td
                      className="py-2.5 px-2.5 text-right num font-semibold whitespace-nowrap"
                      style={{ color: row.annualizedPct >= 0 ? "var(--up)" : "var(--down)" }}
                    >
                      {formatSigned(row.annualizedPct, 1)}%
                    </td>
                    <td className="py-2.5 px-2.5 text-right num whitespace-nowrap hidden xl:table-cell" style={{ color: "var(--fg-muted)" }}>
                      {formatNumber(row.marginEst * lots)}
                    </td>
                    <td className="py-2.5 px-2.5 hidden md:table-cell">
                      {row.duplicateWarningWith ? (
                        <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: "var(--warn)" }}>
                          <AlertTriangle size={11} />
                          Dup ({row.duplicateWarningWith})
                        </span>
                      ) : row.marginStatus === "halt_short" || squeezeHit ? (
                        <span className="text-[11px]" style={{ color: "var(--down)" }}>
                          {text.haltShort}
                        </span>
                      ) : (
                        <span className="text-[11px]" style={{ color: "var(--fg-subtle)" }}>
                          {(lang === "zh" ? row.noteZh : row.noteEn) || "—"}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pl-2.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        disabled={killSwitch}
                        onClick={() => setConfirmRow(row)}
                        className="px-2.5 py-1 border text-[11px] font-medium transition-colors disabled:opacity-40"
                        style={{ borderColor: "var(--border-strong)", color: "var(--accent)" }}
                      >
                        {text.orderBtn}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom Analytics & Order Blotter */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-1">
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-baseline justify-between border-b pb-2.5" style={{ borderColor: "var(--border)" }}>
            <h2 className="text-sm font-semibold">{text.chartAnnTitle} (Top 10)</h2>
            <span className="text-[11px]" style={{ color: "var(--fg-subtle)" }}>{text.chartAnnSub}</span>
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 20, bottom: 4, left: 8 }}>
                <XAxis
                  type="number"
                  tick={{ fill: theme === "dark" ? "#7c899b" : "#526072", fontSize: 11 }}
                  axisLine={{ stroke: theme === "dark" ? "#202838" : "#e2e7ee" }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={46}
                  tick={{ fill: theme === "dark" ? "#9aa7ba" : "#334155", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(15,23,42,0.05)" }}
                  contentStyle={{
                    backgroundColor: theme === "dark" ? "#111620" : "#ffffff",
                    borderColor: theme === "dark" ? "#2d384d" : "#cbd3df",
                    color: theme === "dark" ? "#e8edf5" : "#0f172a",
                    fontSize: 12,
                    borderRadius: 6,
                    boxShadow: "0 8px 24px rgba(0,0,0,0.22)",
                  }}
                  labelStyle={{
                    color: theme === "dark" ? "#e8edf5" : "#0f172a",
                    fontWeight: 600,
                    marginBottom: 4,
                  }}
                  itemStyle={{
                    color: theme === "dark" ? "#10b981" : "#0e9f6e",
                    fontWeight: 600,
                  }}
                  formatter={(v: number) => [`${formatSigned(v, 1)}%`, text.colAnn]}
                />
                <Bar dataKey="ann" radius={[0, 2, 2, 0]} barSize={12}>
                  {chartData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={entry.ann >= 0 ? (theme === "dark" ? "#10b981" : "#0e9f6e") : theme === "dark" ? "#f43f5e" : "#e02424"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: "var(--border)" }}>
            <div>
              <h2 className="text-sm font-semibold">{text.orderLogTitle}</h2>
              <p className="text-[11px]" style={{ color: "var(--fg-subtle)" }}>{text.orderLogSub}</p>
            </div>
            <div className="flex items-center gap-2">
              {orders.length > 0 && (
                <button
                  type="button"
                  onClick={handleDownloadPdfReport}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border text-xs font-medium hover:bg-[var(--surface-subtle)] transition-colors"
                  style={{ borderColor: "var(--border-strong)", color: "var(--accent)" }}
                >
                  <FileDown size={13} />
                  <span>
                    {selectedOrders.length > 0
                      ? lang === "zh"
                        ? `匯出 PDF (${selectedOrders.length})`
                        : `PDF (${selectedOrders.length})`
                      : lang === "zh"
                        ? "匯出 PDF"
                        : "Export PDF"}
                  </span>
                </button>
              )}
              {selectedOrders.length >= 2 && (
                <motion.button
                  type="button"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  onClick={handleBulkRemove}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 border text-xs font-medium"
                  style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
                >
                  <Layers size={12} />
                  <span>{selectedOrders.length} stacked</span>
                  <Trash2 size={11} />
                </motion.button>
              )}
              {orders.length > 0 && (
                <HoldButton
                  idleLabel={text.holdDelete}
                  holdingLabel={text.keepHolding}
                  onConfirm={() => {
                    clearSimOrders();
                    setSelectedOrders([]);
                  }}
                />
              )}
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <CheckCircle2 size={24} className="mx-auto" style={{ color: "var(--fg-subtle)" }} />
              <p className="text-sm font-medium">{text.emptyOrdersTitle}</p>
              <p className="text-xs max-w-sm mx-auto" style={{ color: "var(--fg-subtle)" }}>
                {text.emptyOrdersSub}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr
                    className="border-b text-[11px] uppercase"
                    style={{ borderColor: "var(--border)", color: "var(--fg-subtle)" }}
                  >
                    <th className="text-left py-2 pr-3 font-medium">Time</th>
                    <th className="text-left py-2 px-2 font-medium">Mode</th>
                    <th className="text-left py-2 px-2 font-medium">{text.colSymbol}</th>
                    <th className="text-left py-2 px-2 font-medium">{text.colDir}</th>
                    <th className="text-right py-2 px-2 font-medium">{text.lotsLabel}</th>
                    <th className="text-right py-2 px-2 font-medium">{text.colExecBasis}</th>
                    <th className="text-right py-2 pl-2 font-medium">{text.colNet}</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                  <AnimatePresence initial={false}>
                    {orders.map((o) => {
                      const isSel = selectedOrders.includes(o.id);
                      return (
                        <motion.tr
                          key={o.id}
                          layout
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: isSel ? 0.85 : 1, y: 0 }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                          onClick={() => toggleOrderSelect(o.id)}
                          className="cursor-pointer transition-colors hover:bg-[var(--surface-subtle)]"
                          style={{
                            borderColor: "var(--border)",
                            backgroundColor: isSel ? "var(--accent-soft)" : undefined,
                          }}
                        >
                          <td className="py-2.5 pr-3 num" style={{ color: "var(--fg-muted)" }}>{o.time}</td>
                          <td className="py-2.5 px-2 num" style={{ color: "var(--up)" }}>{o.mode}</td>
                          <td className="py-2.5 px-2 num font-medium">{o.sym}</td>
                          <td className="py-2.5 px-2" style={{ color: "var(--fg-muted)" }}>
                            {o.direction === "rev" ? text.dirRev : text.dirFwd}
                          </td>
                          <td className="py-2.5 px-2 text-right num">{o.qty}</td>
                          <td className="py-2.5 px-2 text-right num">{formatSigned(o.execBasis, 2)}</td>
                          <td
                            className="py-2.5 pl-2 text-right num font-medium"
                            style={{ color: o.estNetPnl >= 0 ? "var(--up)" : "var(--down)" }}
                          >
                            {formatSigned(o.estNetPnl)}
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Institutional Contract Detail Slide-Over Drawer */}
      <AnimatePresence>
        {liveDetail && (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
            onClick={() => setDetailRow(null)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md h-full border-l p-6 overflow-y-auto flex flex-col justify-between gap-6"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            >
              <div className="space-y-6">
                <div className="flex items-start justify-between border-b pb-4" style={{ borderColor: "var(--border)" }}>
                  <div>
                    <div className="num text-[11px]" style={{ color: "var(--accent)" }}>
                      {liveDetail.futCode} · {liveDetail.isMini ? "100sh MINI" : "2,000sh STD"} · {liveDetail.daysToExpiry}d DTE
                    </div>
                    <h2 className="text-lg font-semibold mt-0.5">
                      {liveDetail.code} {lang === "zh" ? liveDetail.nameZh : liveDetail.nameEn}
                    </h2>
                  </div>
                  <button type="button" onClick={() => setDetailRow(null)} aria-label="Close">
                    <X size={18} />
                  </button>
                </div>

                {/* Pricing & Fair Value */}
                <div className="grid grid-cols-2 gap-4 text-xs num">
                  <div>
                    <div style={{ color: "var(--fg-subtle)" }}>Fair Value (F*)</div>
                    <div className="text-base font-semibold mt-0.5">{formatNumber(liveDetail.fairValue, 2)}</div>
                  </div>
                  <div>
                    <div style={{ color: "var(--fg-subtle)" }}>Mispricing (F − F*)</div>
                    <div
                      className="text-base font-semibold mt-0.5"
                      style={{ color: liveDetail.mispricing >= 0 ? "var(--up)" : "var(--down)" }}
                    >
                      {formatSigned(liveDetail.mispricing, 2)}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: "var(--fg-subtle)" }}>Exec Basis</div>
                    <div className="text-base font-semibold mt-0.5">{formatSigned(liveDetail.execBasis, 2)}</div>
                  </div>
                  <div>
                    <div style={{ color: "var(--fg-subtle)" }}>Break-Even Basis</div>
                    <div className="text-base font-semibold mt-0.5">{liveDetail.breakEvenBasis.toFixed(2)}</div>
                  </div>
                </div>

                {/* Exact TWD Fee & Tax Waterfall */}
                <div className="border-t pt-4 space-y-2 text-xs num" style={{ borderColor: "var(--border)" }}>
                  <div className="font-sans font-semibold text-[11px] uppercase tracking-wide" style={{ color: "var(--fg-subtle)" }}>
                    {lang === "zh" ? `損益與稅費拆解（${lots} 口）` : `P&L & Cost Waterfall (${lots} lot)`}
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--fg-muted)" }}>Gross Spread PnL</span>
                    <span>{formatSigned(liveDetail.grossPerLot * lots)} TWD</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--fg-muted)" }}>Spot Commission (est.)</span>
                    <span style={{ color: "var(--down)" }}>-{formatNumber(liveDetail.spotFee * lots)} TWD</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--fg-muted)" }}>Securities Tax (0.3%)</span>
                    <span style={{ color: "var(--down)" }}>-{formatNumber(liveDetail.spotTax * lots)} TWD</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--fg-muted)" }}>Futures Fee + Tax</span>
                    <span style={{ color: "var(--down)" }}>-{formatNumber((liveDetail.futFee + liveDetail.futTax) * lots)} TWD</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t font-semibold" style={{ borderColor: "var(--border)" }}>
                    <span>Net PnL</span>
                    <span style={{ color: liveDetail.netPerLot * lots >= 0 ? "var(--up)" : "var(--down)" }}>
                      {formatSigned(liveDetail.netPerLot * lots)} TWD
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px]" style={{ color: "var(--fg-muted)" }}>
                    <span>Est. Initial Margin</span>
                    <span>{formatNumber(liveDetail.marginEst * lots)} TWD</span>
                  </div>
                  <div className="flex justify-between text-[11px]" style={{ color: "var(--fg-muted)" }}>
                    <span>Annualized Return</span>
                    <span style={{ color: liveDetail.annualizedPct >= 0 ? "var(--up)" : "var(--down)" }}>
                      {formatSigned(liveDetail.annualizedPct, 1)}%
                    </span>
                  </div>
                </div>

                {/* Margin / Short / SBL */}
                <div className="border-t pt-4 space-y-2 text-xs num" style={{ borderColor: "var(--border)" }}>
                  <div className="font-sans font-semibold text-[11px] uppercase tracking-wide" style={{ color: "var(--fg-subtle)" }}>
                    {lang === "zh" ? "融資券與借券資訊" : "Margin, Short & SBL"}
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--fg-muted)" }}>Margin / Short (lots)</span>
                    <span>{formatNumber(liveDetail.marginBalance)} / {formatNumber(liveDetail.shortBalance)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--fg-muted)" }}>Margin Gap (資−券)</span>
                    <span>{formatNumber(liveDetail.shortGap)} ({liveDetail.marginShortRatio}%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--fg-muted)" }}>Open Interest / Volume</span>
                    <span>{formatNumber(liveDetail.openInterest)} / {formatNumber(liveDetail.futVolume)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--fg-muted)" }}>Shareholder Meeting</span>
                    <span>{liveDetail.meetingDate}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={killSwitch}
                onClick={() => setConfirmRow(liveDetail)}
                className="w-full py-2.5 text-sm font-medium text-white disabled:opacity-40"
                style={{ backgroundColor: "var(--accent)" }}
              >
                {lang === "zh" ? `建立模擬委託 (${lots} 口)` : `Stage SIM Order (${lots} lot)`}
              </button>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Manual Order Confirmation Modal */}
      {confirmRow && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.55)" }}
          onClick={() => setConfirmRow(null)}
        >
          <div
            className="w-full max-w-md border p-6 space-y-5"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--border)" }}>
              <h3 className="text-sm font-semibold">
                {lang === "zh" ? "手動確認模擬下單" : "Confirm SIM Order"}
              </h3>
              <button onClick={() => setConfirmRow(null)} aria-label="Close">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-2.5 text-xs num">
              <div className="flex justify-between">
                <span style={{ color: "var(--fg-muted)" }}>{text.colSymbol}</span>
                <span className="font-semibold">{confirmRow.code} {confirmRow.futCode}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--fg-muted)" }}>Mode</span>
                <span style={{ color: "var(--up)" }}>SIM ONLY</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--fg-muted)" }}>{text.colDir}</span>
                <span>{confirmRow.direction === "rev" ? text.dirRev : text.dirFwd}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--fg-muted)" }}>{text.lotsLabel}</span>
                <span>{lots}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--fg-muted)" }}>{text.colExecBasis}</span>
                <span>{formatSigned(confirmRow.execBasis, 2)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t" style={{ borderColor: "var(--border)" }}>
                <span style={{ color: "var(--fg-muted)" }}>{text.colNet}</span>
                <span
                  className="font-semibold"
                  style={{ color: confirmRow.netPerLot * lots >= 0 ? "var(--up)" : "var(--down)" }}
                >
                  {formatSigned(confirmRow.netPerLot * lots)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmRow(null)}
                className="px-4 py-2 text-xs border"
                style={{ borderColor: "var(--border-strong)" }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="px-4 py-2 text-xs font-medium text-white"
                style={{ backgroundColor: "var(--accent)" }}
              >
                {lang === "zh" ? "確認模擬下單" : "Submit SIM Order"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-5 right-5 z-50 px-4 py-2.5 border text-xs num flex items-center gap-2 shadow-lg"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--up)",
              color: "var(--fg)",
            }}
          >
            <CheckCircle2 size={14} style={{ color: "var(--up)" }} />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
