"use client";

import React, { useState } from "react";
import { Check, ShieldCheck, X } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { t } from "@/lib/i18n";

interface SecurityModalProps {
  open: boolean;
  onClose: () => void;
}

export function SecurityModal({ open, onClose }: SecurityModalProps) {
  const {
    lang,
    accountId,
    certPath,
    autoLoginDaily,
    checks,
    certLookupResult,
    runMockCertLookup,
    runMockSkcomCheck,
    saveRegistration,
  } = useAppStore();

  const text = t(lang);
  const [idVal, setIdVal] = useState(accountId);
  const [pwVal, setPwVal] = useState("");
  const [pathVal, setPathVal] = useState(certPath);
  const [autoVal, setAutoVal] = useState(autoLoginDaily);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!open) return null;

  // #04 Live input feedback rules
  const ruleLen = pwVal.length >= 8;
  const ruleNum = /\d/.test(pwVal);
  const ruleSym = /[^A-Za-z0-9]/.test(pwVal);

  const spawnParticles = (el: HTMLElement) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    for (let i = 0; i < 14; i++) {
      const dot = document.createElement("span");
      const size = 4 + Math.random() * 2;
      const angle = Math.random() * Math.PI * 2;
      const dist = 24 + Math.random() * 24;
      dot.style.cssText = `
        position:fixed;left:${cx}px;top:${cy}px;width:${size}px;height:${size}px;
        border-radius:9999px;background:var(--up);pointer-events:none;z-index:9999;
        transform:translate(-50%,-50%);
      `;
      document.body.appendChild(dot);
      const anim = dot.animate(
        [
          { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
          {
            transform: `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist}px)) scale(0)`,
            opacity: 0,
          },
        ],
        { duration: 600, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
      );
      anim.onfinish = () => dot.remove();
    }
  };

  const handleToggleAuto = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAutoVal(e.target.checked);
    if (e.target.checked) spawnParticles(e.target);
  };

  const handleSave = () => {
    saveRegistration(idVal, pathVal, autoVal);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  const passedCount = checks.filter((c) => c.passed).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.55)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl border p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto"
        style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b pb-4" style={{ borderColor: "var(--border)" }}>
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} style={{ color: "var(--accent)" }} />
              <h2 className="text-base font-semibold tracking-tight">{text.secTitle}</h2>
            </div>
            <p className="text-xs mt-1.5 leading-relaxed" style={{ color: "var(--fg-muted)" }}>
              {text.secDisclaimer}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 opacity-70 hover:opacity-100 transition-opacity"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Registration Form */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <label className="space-y-1.5 block">
            <span style={{ color: "var(--fg-muted)" }}>{text.idLabel}</span>
            <input
              type="text"
              value={idVal}
              onChange={(e) => setIdVal(e.target.value)}
              className="w-full px-3 py-2 border bg-transparent num outline-none"
              style={{ borderColor: "var(--border-strong)" }}
            />
          </label>
          <label className="space-y-1.5 block">
            <span style={{ color: "var(--fg-muted)" }}>{text.pwLabel}</span>
            <input
              type="password"
              placeholder="••••••••"
              value={pwVal}
              onChange={(e) => setPwVal(e.target.value)}
              className="w-full px-3 py-2 border bg-transparent num outline-none"
              style={{ borderColor: "var(--border-strong)" }}
            />
          </label>
          <div className="sm:col-span-2 flex flex-wrap gap-x-5 gap-y-1.5 pt-0.5">
            {[
              { ok: ruleLen, label: text.pwRule1 },
              { ok: ruleNum, label: text.pwRule2 },
              { ok: ruleSym, label: text.pwRule3 },
            ].map((rule, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 text-xs transition-all duration-200"
                style={{
                  color: rule.ok ? "var(--fg)" : "var(--fg-subtle)",
                  transform: rule.ok ? "scale(1.03)" : "scale(1)",
                }}
              >
                <span
                  className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full transition-colors duration-200"
                  style={{
                    backgroundColor: rule.ok ? "var(--up)" : "var(--border-strong)",
                    color: "#fff",
                  }}
                >
                  {rule.ok && <Check size={9} strokeWidth={3} />}
                </span>
                {rule.label}
              </span>
            ))}
          </div>
          <label className="sm:col-span-2 space-y-1.5 block">
            <span style={{ color: "var(--fg-muted)" }}>{text.certPathLabel}</span>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={pathVal}
                onChange={(e) => setPathVal(e.target.value)}
                className="flex-1 px-3 py-2 border bg-transparent num outline-none"
                style={{ borderColor: "var(--border-strong)" }}
              />
              <button
                type="button"
                onClick={runMockCertLookup}
                className="px-3.5 py-2 border text-xs font-medium whitespace-nowrap transition-colors"
                style={{ borderColor: "var(--border-strong)", color: "var(--accent)" }}
              >
                {text.lookupCertBtn}
              </button>
            </div>
          </label>
          <label className="sm:col-span-2 flex items-center gap-2.5 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={autoVal}
              onChange={handleToggleAuto}
              className="w-4 h-4 accent-[#0f62fe]"
            />
            <span>{text.autoLoginLabel}</span>
          </label>
        </div>

        {certLookupResult && (
          <div
            className="px-3.5 py-2.5 border-l-2 text-xs num"
            style={{
              backgroundColor: "var(--up-soft)",
              borderColor: "var(--up)",
              color: "var(--up)",
            }}
          >
            {certLookupResult}
          </div>
        )}

        {/* Connected Progress Steps (#02) for --skcom-check */}
        <div className="border-t pt-5 space-y-3" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide uppercase" style={{ color: "var(--fg-muted)" }}>
              --skcom-check ({passedCount}/5)
            </span>
            <button
              type="button"
              onClick={runMockSkcomCheck}
              className="px-3 py-1.5 text-xs font-medium border transition-colors"
              style={{ borderColor: "var(--border-strong)" }}
            >
              {text.runCheckBtn}
            </button>
          </div>

          <div className="flex items-center gap-0 py-1">
            {checks.map((c, idx) => (
              <React.Fragment key={c.key}>
                <div
                  className="w-6 h-6 rounded-full border flex items-center justify-center text-[11px] font-semibold num transition-transform duration-300"
                  style={{
                    borderColor: c.passed ? "var(--up)" : "var(--border-strong)",
                    backgroundColor: c.passed ? "var(--up)" : "transparent",
                    color: c.passed ? "#fff" : "var(--fg-subtle)",
                    transform: c.passed ? "scale(1.06)" : "scale(1)",
                  }}
                >
                  {c.passed ? <Check size={12} strokeWidth={3} /> : idx + 1}
                </div>
                {idx < checks.length - 1 && (
                  <div className="flex-1 h-[2px] relative mx-1" style={{ backgroundColor: "var(--border)" }}>
                    <div
                      className="absolute inset-0 origin-left"
                      style={{
                        backgroundColor: "var(--up)",
                        transform: c.passed ? "scaleX(1)" : "scaleX(0)",
                        transition: "transform 400ms cubic-bezier(0.22, 1, 0.36, 1)",
                      }}
                    />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="divide-y text-xs" style={{ borderColor: "var(--border)" }}>
            {checks.map((c) => (
              <div key={c.key} className="py-2 flex items-center justify-between gap-2" style={{ borderColor: "var(--border)" }}>
                <span>{lang === "zh" ? c.labelZh : c.labelEn}</span>
                <span
                  className="num text-[11px]"
                  style={{ color: c.passed ? "var(--up)" : "var(--down)" }}
                >
                  {c.passed ? "PASS" : "BLOCKED"} · {lang === "zh" ? c.detailZh : c.detailEn}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: "var(--border)" }}>
          <span className="text-xs" style={{ color: "var(--up)" }}>
            {savedNotice ? text.savedMsg : ""}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs border"
              style={{ borderColor: "var(--border-strong)" }}
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 text-xs font-medium text-white"
              style={{ backgroundColor: "var(--accent)" }}
            >
              {text.saveRegBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
