"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

interface FlowNode {
  id: string;
  tag: string;
  title: string;
  file: string;
  summary: string;
  reads: string[];
  outputs: string[];
  href?: string;
}

const LAYERS: { step: string; label: string; cols: string; nodes: FlowNode[] }[] = [
  {
    step: "01",
    label: "Data Sources",
    cols: "grid-cols-1 md:grid-cols-3",
    nodes: [
      {
        id: "twse",
        tag: "EXTERNAL",
        title: "TWSE + TAIFEX OpenAPI",
        file: "STOCK_DAY_ALL · DailyMarketReportFut",
        summary: "Official daily spot close, futures settlement & OI.",
        reads: ["Sync TWSE EOD button"],
        outputs: ["GET /api/market-seed"],
      },
      {
        id: "seed",
        tag: "API ROUTE",
        title: "GET /api/market-seed",
        file: "src/app/api/market-seed/route.ts",
        summary: "Parallel fetch, 1h cache, 20 req/60s limit, safe fallback.",
        reads: ["TWSE OpenAPI", "TAIFEX OpenAPI"],
        outputs: ["useAppStore.syncTwseEod()"],
      },
      {
        id: "data",
        tag: "SEED",
        title: "Static Seed & Bars",
        file: "src/lib/data.ts",
        summary: "30 Taiwan equity/futures pairs & synthetic 1-min K-bars.",
        reads: ["App startup"],
        outputs: ["useAppStore()", "tests/math.test.ts"],
      },
    ],
  },
  {
    step: "02",
    label: "Live State Bus",
    cols: "grid-cols-1 md:grid-cols-2",
    nodes: [
      {
        id: "store",
        tag: "ZUSTAND",
        title: "useAppStore()",
        file: "src/store/useAppStore.ts",
        summary: "Shared memory + localStorage for quotes, orders, K-bars, Kill Switch & loss cap.",
        reads: ["src/lib/data.ts", "GET /api/market-seed", "tickQuotes()"],
        outputs: ["/", "/market", "/strategy", "/login"],
      },
      {
        id: "ticker",
        tag: "LOOP · 2.4s",
        title: "tickQuotes()",
        file: "src/components/AppShell.tsx",
        summary: "Updates simulated quotes, sparklines, live TMF00 bars & unrealized PnL.",
        reads: ["setInterval in AppShell"],
        outputs: ["useAppStore()"],
      },
    ],
  },
  {
    step: "03",
    label: "Calculation Engine",
    cols: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
    nodes: [
      {
        id: "arbmath",
        tag: "MATH",
        title: "computeArbRows()",
        file: "src/lib/math.ts",
        summary: "Basis, fees, 0.3% tax, net PnL, Ann%, F* & duplicate check.",
        reads: ["useAppStore().quotes"],
        outputs: ["/", "/market"],
      },
      {
        id: "bt",
        tag: "BACKTEST",
        title: "runStrategyBacktest()",
        file: "src/lib/math.ts",
        summary: "MA/breakout fills, stop-loss, equity curve, Sharpe & Sortino.",
        reads: ["CSV / K-bars"],
        outputs: ["/strategy"],
      },
      {
        id: "sweep",
        tag: "SWEEP",
        title: "runParameterSweep()",
        file: "src/lib/math.ts",
        summary: "Tests 5 fast/slow/SL combos & ranks by Total PnL.",
        reads: ["CSV / K-bars"],
        outputs: ["/strategy"],
      },
      {
        id: "i18n",
        tag: "I18N",
        title: "t(lang)",
        file: "src/lib/i18n.ts",
        summary: "Instant Traditional Chinese & English dictionary.",
        reads: ["useAppStore().lang"],
        outputs: ["All pages & AppShell"],
      },
    ],
  },
  {
    step: "04",
    label: "Active Pages (Wrapped by AppShell)",
    cols: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-5",
    nodes: [
      {
        id: "p_arb",
        tag: "ROUTE /",
        title: "Arb Terminal",
        file: "src/app/page.tsx",
        summary: "30-stock scanner, drawer, orders, circuit breaker.",
        reads: ["useAppStore()", "computeArbRows()"],
        outputs: ["placeSimOrder()", "syncTwseEod()"],
        href: "/",
      },
      {
        id: "p_market",
        tag: "ROUTE /market",
        title: "Market Watch",
        file: "src/app/market/page.tsx",
        summary: "Basis%, OI, short-halt flags & sparklines.",
        reads: ["useAppStore()", "computeArbRows()"],
        outputs: ["Basis monitor table"],
        href: "/market",
      },
      {
        id: "p_strat",
        tag: "ROUTE /strategy",
        title: "Strategy Sim",
        file: "src/app/strategy/page.tsx",
        summary: "Live TMF00 K-bars, CSV backtest & sweep grid.",
        reads: ["useAppStore()", "runStrategyBacktest()"],
        outputs: ["CSV export", "AreaChart"],
        href: "/strategy",
      },
      {
        id: "p_login",
        tag: "ROUTE /login",
        title: "Login Demo",
        file: "src/app/login/page.tsx",
        summary: "Password rules, cert mock & local config.",
        reads: ["User input"],
        outputs: ["saveRegistration()", "Redirects to /"],
        href: "/login",
      },
      {
        id: "p_arch",
        tag: "ROUTE /architecture",
        title: "Architecture",
        file: "src/app/architecture/page.tsx",
        summary: "This live interactive module flowchart.",
        reads: ["Active project structure"],
        outputs: ["Quick route links"],
        href: "/architecture",
      },
    ],
  },
];

const ALL_NODES = LAYERS.flatMap((l) => l.nodes);

export default function ArchitecturePage() {
  const { lang } = useAppStore();
  const isZh = lang === "zh";
  const [selectedId, setSelectedId] = useState<string>("store");
  const active = ALL_NODES.find((n) => n.id === selectedId) ?? ALL_NODES[0];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-4" style={{ borderColor: "var(--border)" }}>
        <div>
          <h1 className="text-lg font-semibold tracking-tight">
            {isZh ? "系統架構流程圖" : "System Flowchart"}
          </h1>
          <p className="text-xs mt-1" style={{ color: "var(--fg-muted)" }}>
            {isZh
              ? "僅呈現本專案實際運作之模組 · 點擊任一節點查看呼叫關係"
              : "Active project modules only · Click any node to trace calls & outputs"}
          </p>
        </div>
        <span className="num text-[11px]" style={{ color: "var(--fg-subtle)" }}>
          One-way flow: Data → Store → Engine → Pages
        </span>
      </div>

      {/* Cable-Managed Vertical Flowchart */}
      <div className="space-y-1">
        {LAYERS.map((layer, layerIdx) => (
          <React.Fragment key={layer.step}>
            <section className="space-y-2.5 py-2">
              <div className="flex items-center justify-between text-[11px] num uppercase tracking-wider" style={{ color: "var(--fg-subtle)" }}>
                <span style={{ color: "var(--accent)" }}>
                  {layer.step} / {layer.label}
                </span>
                <span className="flex-1 mx-4 h-[1px]" style={{ backgroundColor: "var(--border)" }} />
                <span>{layer.nodes.length} nodes</span>
              </div>

              <div className={`grid gap-3 ${layer.cols}`}>
                {layer.nodes.map((node) => {
                  const isActive = node.id === selectedId;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedId(node.id)}
                      className="text-left p-3.5 border transition-colors flex flex-col justify-between gap-2"
                      style={{
                        borderColor: isActive ? "var(--accent)" : "var(--border)",
                        backgroundColor: isActive ? "var(--surface)" : "transparent",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="num text-[10px] font-semibold" style={{ color: isActive ? "var(--accent)" : "var(--fg-subtle)" }}>
                          {node.tag}
                        </span>
                        <span className="num text-[10px] truncate" style={{ color: "var(--fg-subtle)" }}>
                          {node.file.split("/").pop()}
                        </span>
                      </div>
                      <div className="text-sm font-semibold">{node.title}</div>
                      <div className="text-[11px] leading-snug" style={{ color: "var(--fg-muted)" }}>
                        {node.summary}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Symmetrical Vertical Connector Wire */}
            {layerIdx < LAYERS.length - 1 && (
              <div className="flex flex-col items-center py-0.5" aria-hidden="true">
                <div className="w-[1px] h-4" style={{ backgroundColor: "var(--border-strong)" }} />
                <ArrowDown size={12} style={{ color: "var(--fg-subtle)" }} />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Node Inspector Strip */}
      <motion.section
        key={active.id}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="border-y py-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-start"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="md:col-span-5 space-y-1">
          <div className="num text-[11px]" style={{ color: "var(--accent)" }}>
            {active.file}
          </div>
          <h2 className="text-base font-semibold">{active.title}</h2>
          <p className="text-xs leading-relaxed" style={{ color: "var(--fg-muted)" }}>
            {active.summary}
          </p>
        </div>

        <div className="md:col-span-3 space-y-1.5 text-xs">
          <div className="text-[11px] uppercase tracking-wide" style={{ color: "var(--fg-subtle)" }}>
            Reads / Called By
          </div>
          <ul className="space-y-1 num">
            {active.reads.map((item) => (
              <li key={item}>← {item}</li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2 space-y-1.5 text-xs">
          <div className="text-[11px] uppercase tracking-wide" style={{ color: "var(--fg-subtle)" }}>
            Outputs To
          </div>
          <ul className="space-y-1 num">
            {active.outputs.map((item) => (
              <li key={item}>→ {item}</li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2 flex md:justify-end">
          {active.href && active.href !== "/architecture" ? (
            <Link
              href={active.href}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white whitespace-nowrap"
              style={{ backgroundColor: "var(--accent)" }}
            >
              <span>{isZh ? "開啟頁面" : "Open"}</span>
              <ArrowRight size={13} />
            </Link>
          ) : (
            <span className="num text-[11px]" style={{ color: "var(--fg-subtle)" }}>
              {active.tag}
            </span>
          )}
        </div>
      </motion.section>
    </div>
  );
}
