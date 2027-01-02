"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { computeArbRows, formatNumber, formatSigned } from "@/lib/math";
import { t } from "@/lib/i18n";

export default function MarketWatchPage() {
  const { lang, quotes, scenario, lastFlashedCode, lastFlashDir } = useAppStore();
  const text = t(lang);
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const computed = computeArbRows(quotes, scenario === "dup");
    const q = query.trim().toLowerCase();
    return computed
      .filter((r) =>
        q ? `${r.code} ${r.nameZh} ${r.nameEn} ${r.futCode}`.toLowerCase().includes(q) : true
      )
      .sort((a, b) => Math.abs(b.basisPct) - Math.abs(a.basisPct));
  }, [quotes, scenario, query]);

  return (
    <div className="space-y-6">
      {scenario !== "normal" && (
        <div
          className="border-l-2 px-4 py-2 text-xs num"
          style={{ borderColor: "var(--warn)", backgroundColor: "var(--warn-soft)" }}
        >
          {lang === "zh" ? "目前情境模式：" : "Active Scenario: "}
          <strong>{scenario.toUpperCase()}</strong>
        </div>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--border)" }}>
        <div>
          <h1 className="text-lg font-semibold tracking-tight">{text.mwHeading}</h1>
          <p className="text-xs mt-1" style={{ color: "var(--fg-muted)" }}>{text.mwSub}</p>
        </div>

        <div className="relative text-xs">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: "var(--fg-subtle)" }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={text.searchPlaceholder}
            className="pl-8 pr-3 py-1.5 border bg-transparent outline-none w-52"
            style={{ borderColor: "var(--border)" }}
          />
        </div>
      </div>

      <div className="overflow-x-auto border-b" style={{ borderColor: "var(--border)" }}>
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr
              className="border-b text-[11px] uppercase tracking-wide"
              style={{ borderColor: "var(--border)", color: "var(--fg-subtle)" }}
            >
              <th className="text-left py-3 pr-4 font-medium">{text.colSymbol}</th>
              <th className="text-right py-3 px-2.5 font-medium">{text.colDays}</th>
              <th className="text-right py-3 px-2.5 font-medium">{text.colSpotLast}</th>
              <th className="text-right py-3 px-2.5 font-medium">{text.colFutLast}</th>
              <th className="text-right py-3 px-2.5 font-medium">{text.colBasis}</th>
              <th className="text-right py-3 px-2.5 font-medium">{text.colBasisPct}</th>
              <th className="text-right py-3 px-2.5 font-medium">{text.colOI}</th>
              <th className="text-right py-3 px-2.5 font-medium">{text.colVol}</th>
              <th className="text-center py-3 px-2.5 font-medium">{text.colStatus}</th>
              <th className="text-left py-3 px-2.5 font-medium hidden lg:table-cell">{text.colMeeting}</th>
              <th className="text-right py-3 px-2.5 font-medium hidden md:table-cell">{text.colMarginUtil}</th>
              <th className="text-right py-3 px-2.5 font-medium hidden xl:table-cell">{text.colShortUtil}</th>
              <th className="text-right py-3 pl-3 font-medium">{text.colTrend}</th>
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
            {rows.map((r) => {
              const flashed = lastFlashedCode === r.code;
              const flashCls = flashed ? (lastFlashDir === "up" ? "tick-up" : "tick-down") : "";
              const min = Math.min(...r.spark);
              const max = Math.max(...r.spark);
              const pts = r.spark
                .map((v, i) => {
                  const x = (i / Math.max(1, r.spark.length - 1)) * 68;
                  const y = 20 - ((v - min) / (max - min || 1)) * 16;
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                })
                .join(" ");

              return (
                <tr
                  key={r.id}
                  className={`transition-colors hover:bg-[var(--surface-subtle)] ${flashCls}`}
                  style={{ borderColor: "var(--border)" }}
                >
                  <td className="py-3 pr-4 whitespace-nowrap">
                    <span className="font-medium">{r.code} {lang === "zh" ? r.nameZh : r.nameEn}</span>
                    <span className="ml-2 num text-[11px]" style={{ color: "var(--fg-subtle)" }}>
                      {r.futCode}{r.isMini ? " 100sh" : ""}
                    </span>
                  </td>
                  <td className="py-3 px-2.5 text-right num" style={{ color: "var(--fg-muted)" }}>{r.daysToExpiry}</td>
                  <td className="py-3 px-2.5 text-right num">{formatNumber(r.spotLast, 1)}</td>
                  <td className="py-3 px-2.5 text-right num">{formatNumber(r.futLast, 1)}</td>
                  <td
                    className="py-3 px-2.5 text-right num font-medium"
                    style={{ color: r.lastBasis >= 0 ? "var(--up)" : "var(--down)" }}
                  >
                    {formatSigned(r.lastBasis, 2)}
                  </td>
                  <td
                    className="py-3 px-2.5 text-right num font-semibold"
                    style={{ color: r.basisPct >= 0 ? "var(--up)" : "var(--down)" }}
                  >
                    {formatSigned(r.basisPct, 2)}%
                  </td>
                  <td className="py-3 px-2.5 text-right num">{formatNumber(r.openInterest)}</td>
                  <td className="py-3 px-2.5 text-right num" style={{ color: "var(--fg-muted)" }}>{formatNumber(r.futVolume)}</td>
                  <td className="py-3 px-2.5 text-center whitespace-nowrap">
                    {r.marginStatus === "halt_short" ? (
                      <span className="text-[11px] font-medium" style={{ color: "var(--down)" }}>
                        {text.haltShort}
                      </span>
                    ) : (
                      <span className="text-[11px]" style={{ color: "var(--fg-subtle)" }}>
                        {text.normal}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-2.5 num hidden lg:table-cell" style={{ color: "var(--fg-muted)" }}>
                    {r.meetingDate}
                  </td>
                  <td className="py-3 px-2.5 text-right num hidden md:table-cell">
                    {r.marginUtilPct.toFixed(2)}%
                  </td>
                  <td className="py-3 px-2.5 text-right num hidden xl:table-cell" style={{ color: "var(--fg-muted)" }}>
                    {r.shortUtilPct.toFixed(2)}%
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <svg width="70" height="22" className="inline-block align-middle">
                      <polyline
                        fill="none"
                        stroke={r.lastBasis >= 0 ? "var(--up)" : "var(--down)"}
                        strokeWidth="1.6"
                        points={pts}
                      />
                    </svg>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
