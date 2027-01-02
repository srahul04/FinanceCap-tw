"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, FileText, LogOut, Mail, ShieldCheck } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { computeArbRows, formatNumber, formatSigned } from "@/lib/math";

export default function AccountPage() {
  const router = useRouter();
  const {
    lang,
    isLoggedIn,
    privacyMode,
    userName,
    userEmail,
    accountCode,
    accountCreatedDate,
    orders,
    quotes,
    scenario,
    togglePrivacyMode,
    logoutUser,
  } = useAppStore();

  const isZh = lang === "zh";
  const rows = useMemo(() => computeArbRows(quotes, scenario === "dup"), [quotes, scenario]);

  const realizedSim = orders.reduce((s, o) => s + o.estNetPnl, 0);
  const marginUsed = orders.reduce((s, o) => {
    const m = rows.find((r) => r.code === o.code);
    return s + (m ? m.marginEst * o.qty : 0);
  }, 0);

  const baseCapital = 1_500_000;
  const totalEquity = baseCapital + realizedSim;
  const availableCash = Math.max(0, totalEquity - marginUsed);

  const maskMoney = (v: number, signed = false) => {
    if (privacyMode) return "NT$ ••••••";
    return `NT$ ${signed ? formatSigned(v) : formatNumber(v)}`;
  };

  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <h1 className="text-lg font-semibold">
          {isZh ? "尚未登入模擬帳戶" : "Not Signed In"}
        </h1>
        <p className="text-xs" style={{ color: "var(--fg-muted)" }}>
          {isZh
            ? "請先登入以檢視您的個人化模擬投資組合、資金狀態與帳號資訊。"
            : "Sign in to view your personalized simulation profile, funds, and portfolio positions."}
        </p>
        <Link
          href="/login"
          className="inline-block px-5 py-2.5 text-xs font-medium text-white"
          style={{ backgroundColor: "var(--accent)" }}
        >
          {isZh ? "前往登入" : "Go to Login"}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Profile Header */}
      <section className="flex flex-wrap items-center justify-between gap-4 border-b pb-6" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-4">
          <img
            src="/images/profile.jpg"
            alt={userName}
            className="w-14 h-14 rounded-full object-cover object-top border-2 shrink-0"
            style={{ borderColor: "var(--accent)" }}
          />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-semibold tracking-tight">{userName}</h1>
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold num border"
                style={{ borderColor: "var(--up)", color: "var(--up)" }}
              >
                <ShieldCheck size={11} />
                SIM VERIFIED
              </span>
            </div>
            <p className="text-xs mt-1 num" style={{ color: "var(--fg-muted)" }}>
              {userEmail} · ID: {accountCode} · {isZh ? "建立日期" : "Created"}: {accountCreatedDate}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={togglePrivacyMode}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border font-medium"
            style={{ borderColor: "var(--border-strong)" }}
          >
            {privacyMode ? <Eye size={13} /> : <EyeOff size={13} />}
            <span>{privacyMode ? (isZh ? "顯示金額" : "Show Values") : isZh ? "隱私模式" : "Privacy Mode"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              logoutUser();
              router.push("/login");
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border font-medium"
            style={{ borderColor: "var(--border-strong)", color: "var(--down)" }}
          >
            <LogOut size={13} />
            <span>{isZh ? "登出" : "Sign Out"}</span>
          </button>
        </div>
      </section>

      {/* Funds & Margin KPI Strip */}
      <section
        className="grid grid-cols-2 lg:grid-cols-4 border-y divide-y lg:divide-y-0 lg:divide-x"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="py-5 lg:pr-5" style={{ borderColor: "var(--border)" }}>
          <div className="text-[11px] uppercase tracking-wide" style={{ color: "var(--fg-subtle)" }}>
            {isZh ? "模擬總權益" : "Total Equity (SIM)"}
          </div>
          <div className="text-lg font-semibold num mt-1">{maskMoney(totalEquity)}</div>
        </div>
        <div className="py-5 px-4 lg:px-5" style={{ borderColor: "var(--border)" }}>
          <div className="text-[11px] uppercase tracking-wide" style={{ color: "var(--fg-subtle)" }}>
            {isZh ? "可用資金" : "Available Cash"}
          </div>
          <div className="text-lg font-semibold num mt-1">{maskMoney(availableCash)}</div>
        </div>
        <div className="py-5 lg:px-5" style={{ borderColor: "var(--border)" }}>
          <div className="text-[11px] uppercase tracking-wide" style={{ color: "var(--fg-subtle)" }}>
            {isZh ? "已用保證金" : "Margin Used"}
          </div>
          <div className="text-lg font-semibold num mt-1">{maskMoney(marginUsed)}</div>
        </div>
        <div className="py-5 px-4 lg:pl-5" style={{ borderColor: "var(--border)" }}>
          <div className="text-[11px] uppercase tracking-wide" style={{ color: "var(--fg-subtle)" }}>
            {isZh ? "累計模擬損益" : "Realized SIM PnL"}
          </div>
          <div
            className="text-lg font-semibold num mt-1"
            style={{ color: realizedSim >= 0 ? "var(--up)" : "var(--down)" }}
          >
            {maskMoney(realizedSim, true)}
          </div>
        </div>
      </section>

      {/* Active Simulated Portfolio Holdings */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold">
          {isZh ? "模擬持有部位" : "Simulated Arbitrage Positions"} ({orders.length})
        </h2>
        {orders.length === 0 ? (
          <p className="text-xs py-6" style={{ color: "var(--fg-subtle)" }}>
            {isZh ? "目前沒有模擬部位，請至「套利終端」建立委託。" : "No open simulated positions yet. Stage an order from Arb Terminal."}
          </p>
        ) : (
          <div className="overflow-x-auto border-t border-b" style={{ borderColor: "var(--border)" }}>
            <table className="w-full text-xs num">
              <thead>
                <tr className="border-b text-[11px] uppercase" style={{ borderColor: "var(--border)", color: "var(--fg-subtle)" }}>
                  <th className="text-left py-2.5 pr-4 font-medium">Contract</th>
                  <th className="text-left py-2.5 px-3 font-medium">Direction</th>
                  <th className="text-right py-2.5 px-3 font-medium">Lots</th>
                  <th className="text-right py-2.5 px-3 font-medium">Exec Basis</th>
                  <th className="text-right py-2.5 pl-3 font-medium">Est. Net PnL</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                {orders.map((o) => (
                  <tr key={o.id} style={{ borderColor: "var(--border)" }}>
                    <td className="py-2.5 pr-4 font-medium">{o.sym}</td>
                    <td className="py-2.5 px-3 font-sans" style={{ color: "var(--fg-muted)" }}>
                      {o.direction === "rev" ? "Rev: Short Spot + Long Fut" : "Fwd: Long Spot + Short Fut"}
                    </td>
                    <td className="py-2.5 px-3 text-right">{privacyMode ? "••" : o.qty}</td>
                    <td className="py-2.5 px-3 text-right">{privacyMode ? "•••" : formatSigned(o.execBasis, 2)}</td>
                    <td
                      className="py-2.5 pl-3 text-right font-semibold"
                      style={{ color: o.estNetPnl >= 0 ? "var(--up)" : "var(--down)" }}
                    >
                      {maskMoney(o.estNetPnl, true)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Support & Legal Footer Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 text-xs">
        <div className="border p-5 space-y-2" style={{ borderColor: "var(--border)" }}>
          <div className="font-semibold flex items-center gap-2">
            <Mail size={14} style={{ color: "var(--accent)" }} />
            <span>{isZh ? "客服支援中心" : "Support Portal"}</span>
          </div>
          <p style={{ color: "var(--fg-muted)" }}>
            {isZh
              ? "有任何帳戶或模擬功能問題，點擊下方直接發送電子郵件至支援團隊。"
              : "Need help with your account or simulated reports? Click below to open your email client directly."}
          </p>
          <a
            href="mailto:support@financecap.com?subject=FinanceCap-tw%20Account%20Support&body=Account%20ID%3A%20FC-TW-008421%0AName%3A%20Rahul%20S%0A%0AIssue%3A%20"
            className="inline-block pt-1 font-medium hover:underline"
            style={{ color: "var(--accent)" }}
          >
            support@financecap.com →
          </a>
        </div>

        <div className="border p-5 space-y-2" style={{ borderColor: "var(--border)" }}>
          <div className="font-semibold flex items-center gap-2">
            <FileText size={14} style={{ color: "var(--accent)" }} />
            <span>{isZh ? "使用者協議與風險揭露" : "Terms & Risk Disclosure"}</span>
          </div>
          <p style={{ color: "var(--fg-muted)" }}>
            {isZh
              ? "隨時檢視台灣期貨槓桿、停券與模擬交易之完整風險聲明。"
              : "Review full Taiwan single-stock futures risk disclosures, tax assumptions, and platform terms."}
          </p>
          <Link href="/terms" className="inline-block pt-1 font-medium hover:underline" style={{ color: "var(--accent)" }}>
            {isZh ? "開啟使用者協議 →" : "Read User Agreement →"}
          </Link>
        </div>
      </section>
    </div>
  );
}
