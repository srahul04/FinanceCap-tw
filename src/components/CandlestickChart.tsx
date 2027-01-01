"use client";

import React, { useEffect, useRef } from "react";
import { createChart, ColorType, CandlestickSeries, HistogramSeries, type Time } from "lightweight-charts";
import type { KBar, Theme } from "@/types/finance";

interface CandlestickChartProps {
  bars: KBar[];
  theme: Theme;
}

export function CandlestickChart({ bars, theme }: CandlestickChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || bars.length === 0) return;

    const isDark = theme === "dark";
    const chart = createChart(el, {
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: isDark ? "#9aa7ba" : "#526072",
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: isDark ? "rgba(255,255,255,0.04)" : "rgba(15,23,42,0.05)" },
        horzLines: { color: isDark ? "rgba(255,255,255,0.04)" : "rgba(15,23,42,0.05)" },
      },
      rightPriceScale: {
        borderColor: isDark ? "#202838" : "#e2e7ee",
      },
      timeScale: {
        borderColor: isDark ? "#202838" : "#e2e7ee",
        timeVisible: true,
        secondsVisible: false,
      },
      width: el.clientWidth,
      height: 300,
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: isDark ? "#10b981" : "#0e9f6e",
      downColor: isDark ? "#f43f5e" : "#e02424",
      borderVisible: false,
      wickUpColor: isDark ? "#10b981" : "#0e9f6e",
      wickDownColor: isDark ? "#f43f5e" : "#e02424",
    });

    const volSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: "volume" },
      priceScaleId: "",
    });

    volSeries.priceScale().applyOptions({
      scaleMargins: { top: 0.82, bottom: 0 },
    });

    const formatted = bars.map((b) => ({
      time: b.time as Time,
      open: b.open,
      high: b.high,
      low: b.low,
      close: b.close,
    }));

    const volData = bars.map((b) => ({
      time: b.time as Time,
      value: b.volume,
      color:
        b.close >= b.open
          ? isDark
            ? "rgba(16,185,129,0.28)"
            : "rgba(14,159,110,0.25)"
          : isDark
            ? "rgba(244,63,94,0.28)"
            : "rgba(224,36,36,0.25)",
    }));

    candleSeries.setData(formatted);
    volSeries.setData(volData);
    chart.timeScale().fitContent();

    const observer = new ResizeObserver(() => {
      if (el) chart.applyOptions({ width: el.clientWidth });
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      chart.remove();
    };
  }, [bars, theme]);

  return <div ref={containerRef} className="w-full h-[300px]" />;
}
