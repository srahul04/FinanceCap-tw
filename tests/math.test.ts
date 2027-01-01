import { describe, expect, it } from "vitest";
import { computeArbRows, runParameterSweep, runStrategyBacktest } from "../src/lib/math";
import { INITIAL_QUOTES, generateSyntheticBars } from "../src/lib/data";

describe("Quant engine math", () => {
  it("computes executable basis, direction, and annualized return", () => {
    const rows = computeArbRows(INITIAL_QUOTES, false);
    expect(rows.length).toBe(INITIAL_QUOTES.length);

    const adata = rows.find((r) => r.code === "3260");
    expect(adata).toBeDefined();
    expect(adata!.direction).toBe("rev");
    expect(adata!.execBasis).toBeCloseTo(17.5, 2);
    expect(adata!.netPerLot).toBeGreaterThan(0);
    expect(adata!.annualizedPct).toBeGreaterThan(0);
    expect(adata!.netPerLot).toBe(adata!.grossPerLot - adata!.totalCost);
    expect(adata!.fairValue).toBeGreaterThan(0);
    expect(rows.length).toBeGreaterThanOrEqual(30);
  });

  it("flags duplicate quotes when duplicate scenario is enabled", () => {
    const rows = computeArbRows(INITIAL_QUOTES, true);
    const auras = rows.find((r) => r.code === "3324");
    const psmc = rows.find((r) => r.code === "6770");
    expect(auras?.duplicateWarningWith).toBe("6770");
    expect(psmc?.duplicateWarningWith).toBe("3324");
  });

  it("runs deterministic strategy backtest with equity curve and ratios", () => {
    const bars = generateSyntheticBars(80);
    const res = runStrategyBacktest(bars, "trend_v12");
    expect(res.equityCurve.length).toBe(80);
    expect(Number.isFinite(res.totalPnl)).toBe(true);
    expect(Number.isFinite(res.sharpeProxy)).toBe(true);
    expect(Number.isFinite(res.sortinoProxy)).toBe(true);
    expect(res.maxDrawdown).toBeGreaterThanOrEqual(0);
  });

  it("runs parameter sweep across MA/stop-loss grid", () => {
    const bars = generateSyntheticBars(120);
    const sweep = runParameterSweep(bars);
    expect(sweep.length).toBe(5);
    expect(sweep[0].totalPnl).toBeGreaterThanOrEqual(sweep[sweep.length - 1].totalPnl);
  });
});
