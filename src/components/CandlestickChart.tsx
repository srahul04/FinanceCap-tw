"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  createChart,
  ColorType,
  CandlestickSeries,
  HistogramSeries,
  type Time,
  type ISeriesApi,
  type MouseEventParams,
} from "lightweight-charts";
import type { KBar, Theme } from "@/types/finance";

interface CandlestickChartProps {
  bars: KBar[];
  theme: Theme;
}

export function CandlestickChart({ bars, theme }: CandlestickChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const candleRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const volRef = useRef<ISeriesApi<"Histogram"> | null>(null);
  const [hovered, setHovered] = useState<KBar | null>(null);

  const latest = hovered ?? (bars.length > 0 ? bars[bars.length - 1] : null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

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
      crosshair: {
        vertLine: { color: isDark ? "#4c8dff" : "#0f62fe", width: 1, style: 2 },
        horzLine: { color: isDark ? "#4c8dff" : "#0f62fe", width: 1, style: 2 },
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
      height: 320,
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
    volSeries.priceScale().applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });

    candleRef.current = candleSeries;
    volRef.current = volSeries;

    const onCrosshair = (param: MouseEventParams<Time>) => {
      if (!param.time) {
        setHovered(null);
        return;
      }
      const c = param.seriesData.get(candleSeries) as
        | { open: number; high: number; low: number; close: number }
        | undefined;
      const v = param.seriesData.get(volSeries) as { value: number } | undefined;
      if (c) {
        setHovered({
          time: Number(param.time),
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
          volume: v?.value ?? 0,
        });
      }
    };

    chart.subscribeCrosshairMove(onCrosshair);

    const observer = new ResizeObserver(() => {
      if (el) chart.applyOptions({ width: el.clientWidth });
    });
    observer.observe(el);

    return () => {
      chart.unsubscribeCrosshairMove(onCrosshair);
      observer.disconnect();
      chart.remove();
      candleRef.current = null;
      volRef.current = null;
    };
  }, [theme]);

  useEffect(() => {
    if (!candleRef.current || !volRef.current || bars.length === 0) return;
    const isDark = theme === "dark";

    candleRef.current.setData(
      bars.map((b) => ({
        time: b.time as Time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
      }))
    );

    volRef.current.setData(
      bars.map((b) => ({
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
      }))
    );
  }, [bars, theme]);

  return (
    <div className="space-y-2">
      {/* Live OHLC Crosshair Readout Strip */}
      {latest && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] num" style={{ color: "var(--fg-muted)" }}>
          <span className="font-semibold" style={{ color: "var(--fg)" }}>
            TMF00 · 1m
          </span>
          <span>O <strong style={{ color: "var(--fg)" }}>{latest.open.toFixed(1)}</strong></span>
          <span>H <strong style={{ color: "var(--up)" }}>{latest.high.toFixed(1)}</strong></span>
          <span>L <strong style={{ color: "var(--down)" }}>{latest.low.toFixed(1)}</strong></span>
          <span>
            C{" "}
            <strong style={{ color: latest.close >= latest.open ? "var(--up)" : "var(--down)" }}>
              {latest.close.toFixed(1)}
            </strong>
          </span>
          <span>Vol <strong style={{ color: "var(--fg)" }}>{latest.volume}</strong></span>
          <span className="ml-auto" style={{ color: "var(--fg-subtle)" }}>
            {new Date(latest.time * 1000).toTimeString().slice(0, 5)} · Refresh 3.5s
          </span>
        </div>
      )}
      <div
        ref={containerRef}
        className="w-full h-[320px] border-t border-b"
        style={{ borderColor: "var(--border)" }}
      />
    </div>
  );
}
