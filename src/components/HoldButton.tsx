"use client";

import React, { useEffect, useRef, useState } from "react";

interface HoldButtonProps {
  idleLabel: string;
  holdingLabel: string;
  onConfirm: () => void;
  durationMs?: number;
  className?: string;
}

export function HoldButton({
  idleLabel,
  holdingLabel,
  onConfirm,
  durationMs = 1200,
  className = "",
}: HoldButtonProps) {
  const [holding, setHolding] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancel = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
  };

  const start = () => {
    setHolding(true);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setHolding(false);
      onConfirm();
    }, durationMs);
  };

  useEffect(() => cancel, []);

  return (
    <button
      type="button"
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      className={`relative overflow-hidden select-none px-3 py-1.5 text-xs font-medium border transition-transform duration-150 ${
        holding ? "scale-[0.98]" : "scale-100"
      } ${className}`}
      style={{
        borderColor: "var(--border-strong)",
        color: "var(--down)",
        backgroundColor: "transparent",
      }}
    >
      <span
        aria-hidden
        className="absolute inset-0 origin-left pointer-events-none"
        style={{
          backgroundColor: "var(--down-soft)",
          transform: holding ? "scaleX(1)" : "scaleX(0)",
          transition: holding
            ? `transform ${durationMs}ms linear`
            : "transform 200ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />
      <span className="relative z-10">{holding ? holdingLabel : idleLabel}</span>
    </button>
  );
}
