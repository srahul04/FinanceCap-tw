"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

// #08 Floating Selection Toolbar — appears centered 8px above selected text
export function FloatingSelectionToolbar() {
  const [pos, setPos] = useState<{ x: number; y: number; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const update = () => {
      const sel = window.getSelection();
      const raw = sel?.toString().trim() ?? "";
      if (!sel || sel.isCollapsed || !raw || raw.length > 160) {
        setPos(null);
        setCopied(false);
        return;
      }
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) {
        setPos(null);
        return;
      }
      setPos({
        x: Math.max(48, Math.min(window.innerWidth - 48, rect.left + rect.width / 2)),
        y: Math.max(12, rect.top - 8),
        text: raw,
      });
    };

    const hide = () => setPos(null);
    document.addEventListener("mouseup", update);
    document.addEventListener("keyup", update);
    document.addEventListener("scroll", hide, true);
    return () => {
      document.removeEventListener("mouseup", update);
      document.removeEventListener("keyup", update);
      document.removeEventListener("scroll", hide, true);
    };
  }, []);

  if (!pos) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(pos.text);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setPos(null);
      }, 650);
    } catch {
      setPos(null);
    }
  };

  return (
    <div
      className="fixed z-50 px-2 py-1 border flex items-center gap-2 text-[11px] shadow-lg transition-all duration-150"
      style={{
        left: pos.x,
        top: pos.y,
        transform: "translate(-50%, -100%)",
        backgroundColor: "var(--surface)",
        borderColor: "var(--border-strong)",
        color: "var(--fg)",
      }}
      onMouseDown={(e) => e.preventDefault()}
    >
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1 font-medium px-1.5 py-0.5 hover:opacity-80 transition-opacity"
      >
        {copied ? <Check size={12} style={{ color: "var(--up)" }} /> : <Copy size={12} />}
        <span>{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}
