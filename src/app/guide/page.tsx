"use client";

import React, { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { formatNumber, formatSigned } from "@/lib/math";

export default function GuidePage() {
  const { lang } = useAppStore();
  const isZh = lang === "zh";

  // Interactive quick profit calculator for beginners
  const [spotPrice, setSpotPrice] = useState(300);
  const [futPrice, setFutPrice] = useState(292);
  const [isMini, setIsMini] = useState(false);
  const [dte, setDte] = useState(21);

  const mult = isMini ? 100 : 2000;
  const spread = +(spotPrice - futPrice).toFixed(2);
  const gross = Math.round(spread * mult);
  const spotFee = Math.round(spotPrice * mult * 0.001425 * 0.6 * 2);
  const spotTax = Math.round(spotPrice * mult * 0.003);
  const futFee = 80;
  const futTax = Math.round(futPrice * mult * 0.00002 * 2);
  const totalCost = spotFee + spotTax + futFee + futTax;
  const net = gross - totalCost;
  const margin = Math.round(futPrice * mult * 0.135);
  const netPct = margin > 0 ? +((net / margin) * 100).toFixed(2) : 0;
  const annPct = dte > 0 ? +((netPct * 365) / dte).toFixed(1) : 0;
  const breakEven = +(totalCost / mult).toFixed(2);

  const concepts = isZh
    ? [
        { term: "現股 / 期貨價差", desc: "同一檔股票在現貨市場與期貨市場的價格差距。" },
        { term: "可成交價差", desc: "使用當下真正能成交的買價與賣價計算，而非中間價。" },
        { term: "逆價差 (空現+多期)", desc: "現股比期貨貴時：賣出現股、買進期貨等待結算收斂。" },
        { term: "正價差 (多現+空期)", desc: "期貨比現股貴時：買進現股、賣出期貨等待結算收斂。" },
        { term: "停券警告", desc: "股東會或現金增資前暫停融券放空，逆價差可能無法執行。" },
        { term: "保證金估", desc: "操作期貨所需的擔保金，模型依契約價值約 13.5% 估算。" },
      ]
    : [
        { term: "Spot vs. Futures Basis", desc: "The price gap between a company's real share and its futures contract." },
        { term: "Executable Basis", desc: "Uses actual fillable Bid/Ask quotes instead of midpoint or last price." },
        { term: "Reverse Arb (Short Spot + Long Fut)", desc: "Used when spot trades above futures: sell spot, buy futures." },
        { term: "Forward Arb (Long Spot + Short Fut)", desc: "Used when futures trade above spot: buy spot, sell futures." },
        { term: "Short Halted (停券)", desc: "Short selling is paused (e.g., rights issues or meetings), blocking reverse arb." },
        { term: "Est. Initial Margin", desc: "Collateral required to hold the futures leg (~13.5% of contract value)." },
      ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="border-b pb-4" style={{ borderColor: "var(--border)" }}>
        <h1 className="text-lg font-semibold tracking-tight">
          {isZh ? "指標說明與試算工具" : "Metrics Guide & Calculator"}
        </h1>
        <p className="text-xs mt-1" style={{ color: "var(--fg-muted)" }}>
          {isZh
            ? "以白話說明台股期現套利常見指標，並提供即時損益試算"
            : "Plain-language reference for Taiwan stock-futures arbitrage with a live profit calculator"}
        </p>
      </div>

      {/* Interactive Calculator */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-b pb-8" style={{ borderColor: "var(--border)" }}>
        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-sm font-semibold">
            {isZh ? "簡易套利損益試算" : "Quick Spread Profit Calculator"}
          </h2>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <label className="space-y-1.5 block">
              <span style={{ color: "var(--fg-muted)" }}>{isZh ? "現股賣價 (Spot Bid)" : "Spot Bid (TWD)"}</span>
              <input
                type="number"
                step={0.5}
                value={spotPrice}
                onChange={(e) => setSpotPrice(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3 py-2 border bg-transparent num outline-none"
                style={{ borderColor: "var(--border-strong)" }}
              />
            </label>
            <label className="space-y-1.5 block">
              <span style={{ color: "var(--fg-muted)" }}>{isZh ? "期貨買價 (Fut Ask)" : "Futures Ask (TWD)"}</span>
              <input
                type="number"
                step={0.5}
                value={futPrice}
                onChange={(e) => setFutPrice(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3 py-2 border bg-transparent num outline-none"
                style={{ borderColor: "var(--border-strong)" }}
              />
            </label>
            <label className="space-y-1.5 block">
              <span style={{ color: "var(--fg-muted)" }}>{isZh ? "剩餘天數 (DTE)" : "Days to Expiry"}</span>
              <input
                type="number"
                min={1}
                max={365}
                value={dte}
                onChange={(e) => setDte(Math.max(1, Math.min(365, Number(e.target.value) || 1)))}
                className="w-full px-3 py-2 border bg-transparent num outline-none"
                style={{ borderColor: "var(--border-strong)" }}
              />
            </label>
            <div className="space-y-1.5">
              <span className="block" style={{ color: "var(--fg-muted)" }}>{isZh ? "契約規模" : "Contract Size"}</span>
              <div className="grid grid-cols-2 border" style={{ borderColor: "var(--border-strong)" }}>
                <button
                  type="button"
                  onClick={() => setIsMini(false)}
                  className="py-2 text-xs font-medium"
                  style={{
                    backgroundColor: !isMini ? "var(--surface-subtle)" : "transparent",
                    color: !isMini ? "var(--fg)" : "var(--fg-muted)",
                  }}
                >
                  2,000sh
                </button>
                <button
                  type="button"
                  onClick={() => setIsMini(true)}
                  className="py-2 text-xs font-medium"
                  style={{
                    backgroundColor: isMini ? "var(--surface-subtle)" : "transparent",
                    color: isMini ? "var(--fg)" : "var(--fg-muted)",
                  }}
                >
                  100sh
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-2.5 text-xs num">
          <div className="flex justify-between py-1.5 border-b" style={{ borderColor: "var(--border)" }}>
            <span style={{ color: "var(--fg-muted)" }}>{isZh ? "毛價差損益" : "Gross Spread PnL"}</span>
            <span>{formatSigned(gross)} TWD</span>
          </div>
          <div className="flex justify-between py-1.5 border-b" style={{ borderColor: "var(--border)" }}>
            <span style={{ color: "var(--fg-muted)" }}>{isZh ? "預估手續費與稅金" : "Est. Fees & Tax"}</span>
            <span style={{ color: "var(--down)" }}>-{formatNumber(totalCost)} TWD</span>
          </div>
          <div className="flex justify-between py-1.5 border-b font-semibold text-sm" style={{ borderColor: "var(--border)" }}>
            <span>{isZh ? "預估淨利 / 口" : "Est. Net Profit / Lot"}</span>
            <span style={{ color: net >= 0 ? "var(--up)" : "var(--down)" }}>{formatSigned(net)} TWD</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span style={{ color: "var(--fg-muted)" }}>{isZh ? "損益兩平價差" : "Break-Even Basis"}</span>
            <span>{breakEven.toFixed(2)} TWD / sh</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span style={{ color: "var(--fg-muted)" }}>{isZh ? "保證金估 / 年化報酬" : "Est. Margin / Annualized"}</span>
            <span>
              {formatNumber(margin)} TWD ·{" "}
              <strong style={{ color: annPct >= 0 ? "var(--up)" : "var(--down)" }}>
                {formatSigned(annPct, 1)}%
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* Plain-Language Concepts */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold">
          {isZh ? "常用指標白話說明" : "Key Terms Explained"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 divide-y md:divide-y-0" style={{ borderColor: "var(--border)" }}>
          {concepts.map((c) => (
            <div key={c.term} className="py-3.5 border-b" style={{ borderColor: "var(--border)" }}>
              <div className="text-xs font-semibold">{c.term}</div>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                {c.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Taiwan Fee & Tax Reference */}
      <section className="border-t pt-6 space-y-3" style={{ borderColor: "var(--border)" }}>
        <h2 className="text-sm font-semibold">
          {isZh ? "台灣交易成本基準（官方費率）" : "Taiwan Transaction Cost Reference"}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs num">
          <div>
            <div style={{ color: "var(--fg-subtle)" }}>{isZh ? "現股手續費上限" : "Spot Max Fee"}</div>
            <div className="font-semibold mt-1">0.1425% / side</div>
          </div>
          <div>
            <div style={{ color: "var(--fg-subtle)" }}>{isZh ? "證券交易稅" : "Securities Tax"}</div>
            <div className="font-semibold mt-1">0.3% (sell)</div>
          </div>
          <div>
            <div style={{ color: "var(--fg-subtle)" }}>{isZh ? "期貨交易稅" : "Futures Tax"}</div>
            <div className="font-semibold mt-1">0.002% / side</div>
          </div>
          <div>
            <div style={{ color: "var(--fg-subtle)" }}>{isZh ? "股票期貨規格" : "Contract Size"}</div>
            <div className="font-semibold mt-1">2,000 / 100 sh</div>
          </div>
        </div>
      </section>

      {/* Desktop & Mobile Downloads */}
      <section className="border-t pt-6 space-y-4" style={{ borderColor: "var(--border)" }}>
        <div>
          <h2 className="text-sm font-semibold">
            {isZh ? "下載桌面版與行動版應用程式" : "Download FinanceCap Apps"}
          </h2>
          <p className="text-xs mt-1" style={{ color: "var(--fg-muted)" }}>
            {isZh
              ? "透過 GitHub Releases 取得 Windows / macOS 安裝檔，或使用瀏覽器安裝 PWA 行動版。"
              : "Download desktop installers via GitHub Releases, or install the mobile PWA directly from your browser."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <a
            href="https://github.com/srahul04/FinanceCap-tw/releases/latest"
            target="_blank"
            rel="noopener noreferrer"
            className="border p-4 space-y-1 hover:bg-[var(--surface-subtle)] transition-colors"
            style={{ borderColor: "var(--border-strong)" }}
          >
            <div className="font-semibold">Windows (.exe)</div>
            <div style={{ color: "var(--fg-muted)" }}>
              {isZh ? "NSIS 安裝程式 · GitHub Releases" : "NSIS installer via GitHub Releases"}
            </div>
          </a>

          <a
            href="https://github.com/srahul04/FinanceCap-tw/releases/latest"
            target="_blank"
            rel="noopener noreferrer"
            className="border p-4 space-y-1 hover:bg-[var(--surface-subtle)] transition-colors"
            style={{ borderColor: "var(--border-strong)" }}
          >
            <div className="font-semibold">macOS (.dmg)</div>
            <div style={{ color: "var(--fg-muted)" }}>
              {isZh ? "DMG 映像檔 · GitHub Releases" : "DMG package via GitHub Releases"}
            </div>
          </a>

          <div className="border p-4 space-y-1" style={{ borderColor: "var(--border)" }}>
            <div className="font-semibold">Mobile &amp; Web (PWA)</div>
            <div style={{ color: "var(--fg-muted)" }}>
              {isZh ? "點擊頂部「Install App」或 Safari 加入主畫面" : "Use Install App in header or Safari Share"}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
