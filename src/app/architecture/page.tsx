"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, ArrowRight, BarChart3, Cpu, Database, Lock, ShieldCheck } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

interface NodeSpec {
  id: string;
  port: string;
  route: string;
  href: string | null;
  icon: React.ElementType;
  titleZh: string;
  titleEn: string;
  roleZh: string;
  roleEn: string;
  bulletsZh: string[];
  bulletsEn: string[];
}

const NODES: NodeSpec[] = [
  {
    id: "data",
    port: "API",
    route: "/api/market-seed",
    href: null,
    icon: Database,
    titleZh: "行情與資料層",
    titleEn: "Market Data Layer",
    roleZh: "TWSE + TAIFEX EOD / SIM-ENGINE",
    roleEn: "TWSE + TAIFEX EOD / SIM-ENGINE",
    bulletsZh: ["平行同步上市收盤與期貨結算價", "IP 限流 20 req / 60s 與逾時回退"],
    bulletsEn: ["Parallel TWSE spot + TAIFEX futures EOD", "Rate-limited (20 req / 60s) with safe fallback"],
  },
  {
    id: "market",
    port: ":8766",
    route: "/market",
    href: "/market",
    icon: Activity,
    titleZh: "看盤監控",
    titleEn: "Market Watch",
    roleZh: "現股 / 個股期貨即時價差",
    roleEn: "Spot vs. Futures Basis Monitor",
    bulletsZh: ["30 檔台灣權值與小型期貨 (100sh)", "停券標記、股東會與融資券使用率"],
    bulletsEn: ["30 Taiwan equities + mini (100sh) contracts", "Short-halt flags, meetings & margin utilization"],
  },
  {
    id: "arb",
    port: ":8767",
    route: "/",
    href: "/",
    icon: BarChart3,
    titleZh: "期現下單機",
    titleEn: "Arb Terminal",
    roleZh: "可成交價差、稅費與風控",
    roleEn: "Executable Basis & Risk Desk",
    bulletsZh: ["理論價 F*、損益拆解與年化排序", "每日虧損熔斷、Kill Switch 與重複報價偵測"],
    bulletsEn: ["Fair value F*, fee waterfall & sortable scanner", "Daily loss breaker, Kill Switch & dup-quote alert"],
  },
  {
    id: "strategy",
    port: ":8768",
    route: "/strategy",
    href: "/strategy",
    icon: Cpu,
    titleZh: "策略模擬",
    titleEn: "Strategy Sim",
    roleZh: "SIM ONLY · 無實單開關",
    roleEn: "SIM ONLY · Hard-Locked",
    bulletsZh: ["TMF00 即時 1 分 K 與規則觸發策略", "CSV 回測、參數掃描與 Sharpe / Sortino"],
    bulletsEn: ["Live TMF00 1-min candles & rule strategies", "CSV backtester, sweep grid & Sharpe / Sortino"],
  },
  {
    id: "security",
    port: "WIN",
    route: "/login",
    href: "/login",
    icon: ShieldCheck,
    titleZh: "安全與憑證規格",
    titleEn: "Security & Companion",
    roleZh: "DPAPI · Cert Store · --skcom-check",
    roleEn: "DPAPI · Cert Store · --skcom-check",
    bulletsZh: ["瀏覽器版不儲存真實密碼", "實單需本機 Windows SKCOM 五項預檢通過"],
    bulletsEn: ["No real credentials stored in browser", "LIVE locked behind local Windows --skcom-check"],
  },
];

export default function ArchitecturePage() {
  const { lang } = useAppStore();
  const isZh = lang === "zh";
  const [selectedId, setSelectedId] = useState<string>("arb");
  const active = NODES.find((n) => n.id === selectedId) ?? NODES[2];
  const ActiveIcon = active.icon;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Minimal Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--border)" }}>
        <div>
          <h1 className="text-lg font-semibold tracking-tight">
            {isZh ? "系統架構" : "System Architecture"}
          </h1>
          <p className="text-xs mt-1" style={{ color: "var(--fg-muted)" }}>
            {isZh ? "點擊任一節點檢視功能與對應頁面" : "Select any node to inspect its role and open the live view"}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs num" style={{ color: "var(--up)" }}>
          <Lock size={12} />
          <span>{isZh ? "SIM / LIVE 嚴格分離" : "SIM / LIVE Strictly Isolated"}</span>
        </div>
      </div>

      {/* Visual Interactive Pipeline */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-stretch">
        {NODES.map((node, idx) => {
          const Icon = node.icon;
          const isSelected = node.id === selectedId;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setSelectedId(node.id)}
              className="relative text-left p-4 border transition-all duration-200 flex flex-col justify-between gap-4"
              style={{
                borderColor: isSelected ? "var(--accent)" : "var(--border)",
                backgroundColor: isSelected ? "var(--surface)" : "transparent",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="num text-[10px] font-semibold" style={{ color: isSelected ? "var(--accent)" : "var(--fg-subtle)" }}>
                  0{idx + 1} · {node.port}
                </span>
                <Icon size={15} style={{ color: isSelected ? "var(--accent)" : "var(--fg-muted)" }} />
              </div>
              <div>
                <div className="text-sm font-semibold">{isZh ? node.titleZh : node.titleEn}</div>
                <div className="text-[11px] num mt-0.5" style={{ color: "var(--fg-subtle)" }}>
                  {node.route}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Focused Detail Panel */}
      <motion.div
        key={active.id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="border-y py-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="md:col-span-5 flex items-start gap-3.5">
          <div className="p-2.5 border shrink-0" style={{ borderColor: "var(--border-strong)" }}>
            <ActiveIcon size={18} style={{ color: "var(--accent)" }} />
          </div>
          <div>
            <div className="num text-[11px]" style={{ color: "var(--fg-subtle)" }}>
              {active.port} · {active.route}
            </div>
            <h2 className="text-base font-semibold mt-0.5">
              {isZh ? active.titleZh : active.titleEn}
            </h2>
            <p className="text-xs mt-1" style={{ color: "var(--fg-muted)" }}>
              {isZh ? active.roleZh : active.roleEn}
            </p>
          </div>
        </div>

        <ul className="md:col-span-5 space-y-2 text-xs" style={{ color: "var(--fg-muted)" }}>
          {(isZh ? active.bulletsZh : active.bulletsEn).map((b, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: "var(--accent)" }} />
              <span>{b}</span>
            </li>
          ))}
        </ul>

        <div className="md:col-span-2 flex md:justify-end">
          {active.href ? (
            <Link
              href={active.href}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white whitespace-nowrap"
              style={{ backgroundColor: "var(--accent)" }}
            >
              <span>{isZh ? "開啟頁面" : "Open View"}</span>
              <ArrowRight size={13} />
            </Link>
          ) : (
            <span className="text-[11px] num" style={{ color: "var(--fg-subtle)" }}>
              GET Endpoint
            </span>
          )}
        </div>
      </motion.div>

      {/* Clean Data Flow Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
        <div className="space-y-1">
          <div className="num text-[11px]" style={{ color: "var(--fg-subtle)" }}>INPUT</div>
          <div className="font-semibold">TWSE + TAIFEX / SIM-ENGINE</div>
        </div>
        <div className="space-y-1">
          <div className="num text-[11px]" style={{ color: "var(--fg-subtle)" }}>ENGINE</div>
          <div className="font-semibold">Fair Value (F*) · Fees · Circuit Breaker</div>
        </div>
        <div className="space-y-1">
          <div className="num text-[11px]" style={{ color: "var(--fg-subtle)" }}>EXECUTION</div>
          <div className="font-semibold">SIM Manual Confirm · LIVE Locked</div>
        </div>
      </div>
    </div>
  );
}
