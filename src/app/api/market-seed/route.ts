import { NextRequest, NextResponse } from "next/server";

// Simple in-memory per-IP rate limiter (edge/serverless instance scoped)
const RATE_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 20;
const bucket = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = bucket.get(ip);
  if (!entry || now > entry.resetAt) {
    bucket.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_REQUESTS_PER_WINDOW) return false;
  entry.count += 1;
  return true;
}

interface TwseStockRow {
  Code?: string;
  ClosingPrice?: string;
  TradeVolume?: string;
}

interface TaifexFutRow {
  Contract?: string;
  "ContractMonth(Week)"?: string;
  SettlementPrice?: string;
  Last?: string;
  OpenInterest?: string;
  TradingSession?: string;
}

const TRACKED_CODES = new Set([
  "3260", "5269", "1802", "3036", "4919", "5483", "3324", "6770", "2330", "3231",
  "2317", "2454", "2308", "2382", "2303", "2881", "2882", "2891", "2886", "2884",
  "2890", "2603", "2609", "2615", "2412", "3045", "6285", "3661", "2357", "3711",
]);

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 5000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 3600 },
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { ok: false, error: "Rate limit exceeded. Please wait before retrying." },
      { status: 429 }
    );
  }

  const startedAt = Date.now();
  const [twseRes, taifexRes] = await Promise.allSettled([
    fetchJsonWithTimeout<TwseStockRow[]>("https://openapi.twse.com.tw/v1/exchangeReport/STOCK_DAY_ALL"),
    fetchJsonWithTimeout<TaifexFutRow[]>("https://openapi.taifex.com.tw/v1/DailyMarketReportFut"),
  ]);

  const prices: Record<string, { close: number; volume: number }> = {};
  const futures: Record<string, { settlement: number; oi: number }> = {};

  const twseRaw = twseRes.status === "fulfilled" ? twseRes.value : null;
  if (Array.isArray(twseRaw)) {
    for (const row of twseRaw) {
      const code = row.Code?.trim() ?? "";
      if (!TRACKED_CODES.has(code)) continue;
      const close = Number(String(row.ClosingPrice ?? "").replace(/,/g, ""));
      const volume = Number(String(row.TradeVolume ?? "").replace(/,/g, ""));
      if (Number.isFinite(close) && close > 0) {
        prices[code] = { close, volume: Number.isFinite(volume) ? volume : 0 };
      }
    }
  }

  const taifexRaw = taifexRes.status === "fulfilled" ? taifexRes.value : null;
  if (Array.isArray(taifexRaw)) {
    for (const row of taifexRaw) {
      const session = row.TradingSession?.trim() ?? "";
      const month = row["ContractMonth(Week)"]?.trim() ?? "";
      const contract = row.Contract?.trim() ?? "";
      if (session !== "一般" || !/^\d{6}$/.test(month) || !contract || futures[contract]) continue;
      const settlement = Number(String(row.SettlementPrice ?? row.Last ?? "").replace(/,/g, ""));
      const oi = Number(String(row.OpenInterest ?? "").replace(/,/g, ""));
      if (Number.isFinite(settlement) && settlement > 0) {
        futures[contract] = { settlement, oi: Number.isFinite(oi) ? oi : 0 };
      }
    }
  }

  const spotCount = Object.keys(prices).length;
  const futCount = Object.keys(futures).length;

  if (spotCount === 0 && futCount === 0) {
    return NextResponse.json({
      ok: false,
      source: "SIM-FALLBACK",
      latencyMs: Date.now() - startedAt,
      error: "Public EOD feeds unavailable; continuing with SIM-ENGINE.",
    });
  }

  return NextResponse.json({
    ok: true,
    source: futCount > 0 ? "TWSE+TAIFEX-EOD" : "TWSE-EOD",
    note: "End-of-day official reference snapshots only; intraday order book remains simulated.",
    latencyMs: Date.now() - startedAt,
    count: spotCount,
    futCount,
    prices,
    futures,
    fetchedAt: new Date().toISOString(),
  });
}
