"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Lock, Mail, ShieldCheck } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

export default function LoginPage() {
  const router = useRouter();
  const {
    lang,
    accountId,
    certPath,
    autoLoginDaily,
    agreementAccepted,
    certLookupResult,
    runMockCertLookup,
    loginUser,
    setAgreementAccepted,
  } = useAppStore();

  const [idVal, setIdVal] = useState(accountId);
  const [pwVal, setPwVal] = useState("");
  const [pathVal, setPathVal] = useState(certPath);
  const [autoVal, setAutoVal] = useState(autoLoginDaily);
  const [termsOk, setTermsOk] = useState(agreementAccepted);
  const [submitting, setSubmitting] = useState(false);

  const isZh = lang === "zh";
  const ruleLen = pwVal.length >= 8;
  const ruleNum = /\d/.test(pwVal);
  const ruleSym = /[^A-Za-z0-9]/.test(pwVal);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!termsOk) return;
    setSubmitting(true);
    setAgreementAccepted(true);
    loginUser(idVal.trim() || "FC-TW-008421", pathVal.trim(), autoVal);
    setTimeout(() => {
      router.push("/");
    }, 300);
  };

  return (
    <div className="min-h-[72vh] flex items-center justify-center py-6">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 border" style={{ borderColor: "var(--border)" }}>
        {/* Left Brand Panel */}
        <div
          className="md:col-span-5 p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r"
          style={{
            backgroundColor: "var(--surface-subtle)",
            borderColor: "var(--border)",
          }}
        >
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-medium num" style={{ color: "var(--up)" }}>
              <span className="w-2 h-2 rounded-full live-dot" style={{ backgroundColor: "var(--up)" }} />
              <span>{isZh ? "SIM 模擬環境" : "SIM ENVIRONMENT"}</span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight leading-snug">
              {isZh ? "登入 FinanceCap" : "Sign in to FinanceCap"}
            </h1>

            <p className="text-xs leading-relaxed" style={{ color: "var(--fg-muted)" }}>
              {isZh
                ? "登入後即可檢視您的個人化模擬投資組合（Rahul S）、資金隱私模式與套利終端。"
                : "Sign in to access your personalized arbitrage simulation account (Rahul S), privacy mode, and portfolio dashboard."}
            </p>
          </div>

          <div className="pt-8 space-y-2.5 text-xs" style={{ color: "var(--fg-muted)" }}>
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} style={{ color: "var(--up)" }} />
              <span>{isZh ? "帳戶代碼：FC-TW-008421" : "Account ID: FC-TW-008421"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock size={14} style={{ color: "var(--accent)" }} />
              <span>{isZh ? "LIVE 實單預設鎖定" : "LIVE orders locked by default"}</span>
            </div>
            <a
              href="mailto:support@financecap.com?subject=FinanceCap%20Login%20Support"
              className="inline-flex items-center gap-2 pt-2 hover:underline"
              style={{ color: "var(--accent)" }}
            >
              <Mail size={13} />
              <span>support@financecap.com</span>
            </a>
          </div>
        </div>

        {/* Right Form Panel */}
        <form onSubmit={handleSubmit} className="md:col-span-7 p-8 space-y-4" style={{ backgroundColor: "var(--surface)" }}>
          <div className="space-y-1.5 text-xs">
            <label className="block font-medium" style={{ color: "var(--fg-muted)" }}>
              {isZh ? "帳戶代碼 / User ID" : "Account ID / User ID"}
            </label>
            <input
              type="text"
              required
              value={idVal}
              onChange={(e) => setIdVal(e.target.value)}
              className="w-full px-3.5 py-2.5 border bg-transparent num text-sm outline-none focus:border-[var(--accent)] transition-colors"
              style={{ borderColor: "var(--border-strong)" }}
            />
          </div>

          <div className="space-y-1.5 text-xs">
            <label className="block font-medium" style={{ color: "var(--fg-muted)" }}>
              {isZh ? "密碼（示範輸入）" : "Password (Demo Input)"}
            </label>
            <input
              type="password"
              value={pwVal}
              onChange={(e) => setPwVal(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 border bg-transparent num text-sm outline-none focus:border-[var(--accent)] transition-colors"
              style={{ borderColor: "var(--border-strong)" }}
            />
            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
              {[
                { ok: ruleLen, label: isZh ? "8+ 字元" : "8+ chars" },
                { ok: ruleNum, label: isZh ? "1 個數字" : "1 number" },
                { ok: ruleSym, label: isZh ? "1 個符號" : "1 symbol" },
              ].map((rule, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 text-[11px] transition-colors"
                  style={{ color: rule.ok ? "var(--up)" : "var(--fg-subtle)" }}
                >
                  <span
                    className="w-3 h-3 rounded-full inline-flex items-center justify-center"
                    style={{ backgroundColor: rule.ok ? "var(--up)" : "var(--border-strong)", color: "#fff" }}
                  >
                    {rule.ok && <Check size={8} strokeWidth={3} />}
                  </span>
                  {rule.label}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <label className="block font-medium" style={{ color: "var(--fg-muted)" }}>
              {isZh ? "憑證路徑 (.pfx)" : "Certificate Path (.pfx)"}
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={pathVal}
                onChange={(e) => setPathVal(e.target.value)}
                className="flex-1 px-3 py-2 border bg-transparent num text-xs outline-none focus:border-[var(--accent)]"
                style={{ borderColor: "var(--border-strong)" }}
              />
              <button
                type="button"
                onClick={runMockCertLookup}
                className="px-3 py-2 border text-xs font-medium whitespace-nowrap hover:bg-[var(--surface-subtle)] transition-colors"
                style={{ borderColor: "var(--border-strong)", color: "var(--accent)" }}
              >
                {isZh ? "查詢憑證" : "Check Cert"}
              </button>
            </div>
            {certLookupResult && (
              <p className="text-[11px] num pt-1" style={{ color: "var(--up)" }}>
                {certLookupResult}
              </p>
            )}
          </div>

          <label className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: "var(--fg-muted)" }}>
            <input
              type="checkbox"
              checked={autoVal}
              onChange={(e) => setAutoVal(e.target.checked)}
              className="w-3.5 h-3.5 accent-[#0f62fe]"
            />
            <span>
              {isZh
                ? "每日開機自動登入（僅登入不自動下單）"
                : "Auto-login daily (login only, never auto-trades)"}
            </span>
          </label>

          {/* Mandatory Risk Agreement Checkbox */}
          <label
            className="flex items-start gap-2.5 text-xs cursor-pointer p-3 border"
            style={{
              borderColor: termsOk ? "var(--up)" : "var(--border-strong)",
              backgroundColor: termsOk ? "var(--up-soft)" : "transparent",
            }}
          >
            <input
              type="checkbox"
              checked={termsOk}
              onChange={(e) => setTermsOk(e.target.checked)}
              className="w-4 h-4 mt-0.5 accent-[#0f62fe] shrink-0"
            />
            <span className="leading-relaxed">
              {isZh ? "我已閱讀並同意 " : "I agree to the "}
              <Link href="/terms" className="underline font-medium" style={{ color: "var(--accent)" }}>
                {isZh ? "使用者協議與台灣期貨風險揭露書" : "Terms & Taiwan Futures Risk Disclosure"}
              </Link>
              {isZh ? "（必填方可繼續）。" : " (required to continue)."}
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting || !termsOk}
            className="w-full py-2.5 text-sm font-medium text-white inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ backgroundColor: "var(--accent)" }}
          >
            <span>{submitting ? (isZh ? "登入中..." : "Signing in...") : isZh ? "進入模擬交易室" : "Enter SIM Terminal"}</span>
            <ArrowRight size={15} />
          </button>

          <p className="text-[11px] text-center" style={{ color: "var(--fg-subtle)" }}>
            {isZh ? "本頁面不會將任何帳號或密碼傳送至外部伺服器" : "No credentials leave your browser in this simulation"}
          </p>
        </form>
      </div>
    </div>
  );
}
