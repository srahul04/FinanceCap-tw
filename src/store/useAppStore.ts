"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CheckItem, KBar, Lang, OrderRecord, PairQuote, Scenario, SimTrade, StrategyState, Theme } from "@/types/finance";
import { INITIAL_CHECKS, INITIAL_QUOTES, INITIAL_SIM_TRADES, INITIAL_STRATEGIES, generateSyntheticBars } from "@/lib/data";

interface AppStore {
  lang: Lang;
  theme: Theme;
  scenario: Scenario;
  lots: number;
  killSwitch: boolean;
  dataSource: "SIM-ENGINE" | "TWSE-EOD";
  maxDailyLossCap: number;
  lastSyncNote: string | null;
  quotes: PairQuote[];
  lastFlashedCode: string | null;
  lastFlashDir: "up" | "down" | null;
  orders: OrderRecord[];
  strategies: StrategyState[];
  simTrades: SimTrade[];
  eventLog: string[];
  tmfLast: number;
  tmfBid: number;
  tmfAsk: number;
  quoteAgeSec: number;
  kbars: KBar[];
  checks: CheckItem[];
  certLookupResult: string | null;
  accountId: string;
  certPath: string;
  autoLoginDaily: boolean;
  isLoggedIn: boolean;
  privacyMode: boolean;
  agreementAccepted: boolean;
  userName: string;
  userEmail: string;
  accountCode: string;
  accountCreatedDate: string;

  setLang: (lang: Lang) => void;
  setTheme: (theme: Theme) => void;
  setScenario: (scenario: Scenario) => void;
  setLots: (lots: number) => void;
  toggleKillSwitch: () => void;
  setMaxDailyLossCap: (cap: number) => void;
  syncTwseEod: () => Promise<void>;
  placeSimOrder: (order: Omit<OrderRecord, "id" | "time" | "mode" | "status">) => void;
  removeSimOrder: (id: string) => void;
  clearSimOrders: () => void;
  flattenAllSim: () => void;
  tickQuotes: () => void;
  toggleStrategy: (id: "trend_v12" | "ma_cross_demo") => void;
  resetStrategyLedger: () => void;
  runMockSkcomCheck: () => void;
  runMockCertLookup: () => void;
  saveRegistration: (id: string, certPath: string, autoLogin: boolean) => void;
  loginUser: (id: string, certPath: string, autoLogin: boolean, email?: string, name?: string) => void;
  logoutUser: () => void;
  togglePrivacyMode: () => void;
  setAgreementAccepted: (accepted: boolean) => void;
}

const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: "ORD-1002",
    time: "10:48:02",
    mode: "SIM",
    sym: "3260 NDF01",
    code: "3260",
    direction: "rev",
    qty: 1,
    execBasis: 17.5,
    estNetPnl: 14533,
    status: "FILLED",
  },
  {
    id: "ORD-1001",
    time: "10:32:15",
    mode: "SIM",
    sym: "1802 KUF01",
    code: "1802",
    direction: "rev",
    qty: 1,
    execBasis: 0.6,
    estNetPnl: 357,
    status: "FILLED",
  },
];

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      lang: "zh",
      theme: "dark",
      scenario: "normal",
      lots: 1,
      killSwitch: false,
      dataSource: "SIM-ENGINE",
      maxDailyLossCap: 25000,
      lastSyncNote: null,
      quotes: INITIAL_QUOTES,
      lastFlashedCode: null,
      lastFlashDir: null,
      orders: INITIAL_ORDERS,
      strategies: INITIAL_STRATEGIES,
      simTrades: INITIAL_SIM_TRADES,
      eventLog: [
        "09:54:01 trend_v12 ENTRY LONG @38818.0",
        "09:59:00 trend_v12 EXIT pnl=-525.5",
        "10:15:01 trend_v12 ENTRY SHORT @38747.0",
        "10:35:07 trend_v12 STOP-LOSS pnl=-865.5",
        "10:39:01 trend_v12 ENTRY LONG @38843.0",
        "10:46:00 trend_v12 EXIT pnl=+294.5",
        "10:48:00 trend_v12 ENTRY LONG @38877.0",
      ],
      tmfLast: 38877,
      tmfBid: 38875,
      tmfAsk: 38879,
      quoteAgeSec: 1.2,
      kbars: generateSyntheticBars(80),
      checks: INITIAL_CHECKS,
      certLookupResult: null,
      accountId: "FC-TW-008421",
      certPath: "C:\\CapitalCA\\demo_cert.pfx",
      autoLoginDaily: true,
      isLoggedIn: false,
      privacyMode: false,
      agreementAccepted: false,
      userName: "Rahul S",
      userEmail: "rahulx0237@gmail.com",
      accountCode: "FC-TW-008421",
      accountCreatedDate: "2026-10-15",

      setLang: (lang) => set({ lang }),
      setTheme: (theme) => set({ theme }),
      setScenario: (scenario) => set({ scenario }),
      setLots: (lots) => set({ lots: Math.max(1, Math.min(50, lots)) }),
      setMaxDailyLossCap: (cap) => set({ maxDailyLossCap: Math.max(5000, Math.min(500000, cap)) }),
      syncTwseEod: async () => {
        try {
          const res = await fetch("/api/market-seed");
          const data = (await res.json()) as {
            ok: boolean;
            source?: string;
            count?: number;
            futCount?: number;
            latencyMs?: number;
            prices?: Record<string, { close: number; volume: number }>;
            futures?: Record<string, { settlement: number; oi: number }>;
            error?: string;
          };
          if (!data.ok || (!data.prices && !data.futures)) {
            set({ lastSyncNote: `Fallback (${data.latencyMs ?? 0}ms): SIM-ENGINE active` });
            return;
          }
          set((s) => ({
            dataSource: "TWSE-EOD",
            lastSyncNote: `${data.source ?? "TWSE-EOD"} synced ${data.count ?? 0} spot / ${data.futCount ?? 0} fut (${data.latencyMs ?? 0}ms)`,
            quotes: s.quotes.map((q) => {
              const hit = data.prices?.[q.code];
              const futPrefix = q.futCode.slice(0, 3);
              const futHit = data.futures?.[futPrefix];
              if (!hit && !futHit) return q;

              const baseSpot = hit?.close ?? (q.spotBid + q.spotAsk) / 2;
              const basis = (q.futBid + q.futAsk) / 2 - (q.spotBid + q.spotAsk) / 2;
              const halfSpread = Math.max(0.05, (q.spotAsk - q.spotBid) / 2);
              const nextSpotBid = +(baseSpot - halfSpread).toFixed(2);
              const nextSpotAsk = +(baseSpot + halfSpread).toFixed(2);
              const nextFutMid = futHit?.settlement ?? +(baseSpot + basis).toFixed(2);
              const futHalf = Math.max(0.1, (q.futAsk - q.futBid) / 2);
              return {
                ...q,
                spotBid: nextSpotBid,
                spotAsk: nextSpotAsk,
                futBid: +(nextFutMid - futHalf).toFixed(2),
                futAsk: +(nextFutMid + futHalf).toFixed(2),
                openInterest: futHit?.oi && futHit.oi > 0 ? futHit.oi : q.openInterest,
                source: data.source ?? "TWSE-EOD",
              };
            }),
          }));
        } catch {
          set({ lastSyncNote: "Offline — continuing with SIM-ENGINE" });
        }
      },
      toggleKillSwitch: () =>
        set((s) => {
          const next = !s.killSwitch;
          const time = new Date().toTimeString().slice(0, 8);
          return {
            killSwitch: next,
            strategies: s.strategies.map((st) => ({
              ...st,
              status: next ? "halted" : "normal",
            })),
            eventLog: [
              `${time} SYSTEM ${next ? "KILL SWITCH ACTIVE" : "KILL SWITCH RELEASED"}`,
              ...s.eventLog.slice(0, 19),
            ],
          };
        }),

      placeSimOrder: (order) =>
        set((s) => {
          if (s.killSwitch) return s;
          const now = new Date().toTimeString().slice(0, 8);
          const rec: OrderRecord = {
            ...order,
            id: `ORD-${Date.now().toString().slice(-4)}`,
            time: now,
            mode: "SIM",
            status: "FILLED",
          };
          const nextOrders = [rec, ...s.orders];
          const realized = nextOrders.reduce((acc, o) => acc + o.estNetPnl, 0);
          const breached = realized <= -s.maxDailyLossCap;
          return {
            orders: nextOrders,
            killSwitch: breached ? true : s.killSwitch,
            eventLog: [
              `${now} SIM ORDER ${rec.sym} ${rec.direction.toUpperCase()} x${rec.qty} basis=${rec.execBasis}${breached ? " [CIRCUIT BREAKER TRIPPED]" : ""}`,
              ...s.eventLog.slice(0, 19),
            ],
          };
        }),

      removeSimOrder: (id) =>
        set((s) => ({
          orders: s.orders.filter((o) => o.id !== id),
        })),

      clearSimOrders: () => set({ orders: [] }),

      flattenAllSim: () =>
        set((s) => {
          const now = new Date().toTimeString().slice(0, 8);
          return {
            strategies: s.strategies.map((st) => ({
              ...st,
              position: 0,
              avgPrice: null,
              unrealizedPnl: 0,
            })),
            eventLog: [`${now} SYSTEM FLATTEN ALL (SIM)`, ...s.eventLog.slice(0, 19)],
          };
        }),

      tickQuotes: () => {
        const s = get();
        const idx = Math.floor(Math.random() * s.quotes.length);
        const target = s.quotes[idx];
        const amp = s.scenario === "vol" ? 1.0 : 0.5;
        const delta = Math.random() > 0.5 ? amp : -amp;
        const spread = +(target.spotAsk - target.spotBid).toFixed(2);
        const newSpotBid = Math.max(10, +(target.spotBid + delta).toFixed(2));
        const newSpotAsk = +(newSpotBid + Math.max(0.05, spread)).toFixed(2);
        const futDelta = +(delta * (s.scenario === "vol" ? 0.6 : 0.85)).toFixed(2);
        const newFutBid = Math.max(10, +(target.futBid + futDelta).toFixed(2));
        const newFutAsk = +(newFutBid + Math.max(0.1, target.futAsk - target.futBid)).toFixed(2);
        const lastBasis = +((newFutBid + newFutAsk) / 2 - (newSpotBid + newSpotAsk) / 2).toFixed(2);

        const nextQuotes = s.quotes.map((q, i) =>
          i === idx
            ? {
                ...q,
                spotBid: newSpotBid,
                spotAsk: newSpotAsk,
                futBid: newFutBid,
                futAsk: newFutAsk,
                futVolume: q.futVolume + Math.floor(Math.random() * 5),
                spark: [...q.spark.slice(1), lastBasis],
              }
            : q
        );

        const tmfStep = (Math.random() > 0.5 ? 1 : -1) * (s.scenario === "vol" ? 4 : 2);
        const nextTmf = s.tmfLast + tmfStep;
        const nextBars = [...s.kbars];
        if (nextBars.length > 0) {
          const last = nextBars[nextBars.length - 1];
          if (Math.random() > 0.92) {
            nextBars.push({
              time: last.time + 60,
              open: last.close,
              high: Math.max(last.close, nextTmf) + 2,
              low: Math.min(last.close, nextTmf) - 2,
              close: nextTmf,
              volume: 45 + Math.floor(Math.random() * 90),
            });
            if (nextBars.length > 160) nextBars.shift();
          } else {
            nextBars[nextBars.length - 1] = {
              ...last,
              high: Math.max(last.high, nextTmf),
              low: Math.min(last.low, nextTmf),
              close: nextTmf,
              volume: last.volume + Math.floor(Math.random() * 14),
            };
          }
        }
        const updatedStrategies = s.strategies.map((st) => {
          if (st.position === 0 || st.avgPrice === null) return st;
          return {
            ...st,
            unrealizedPnl: +(((nextTmf - st.avgPrice) * st.position * 10)).toFixed(1),
          };
        });

        set({
          quotes: nextQuotes,
          lastFlashedCode: target.code,
          lastFlashDir: delta >= 0 ? "up" : "down",
          tmfLast: nextTmf,
          tmfBid: nextTmf - 2,
          tmfAsk: nextTmf + 2,
          quoteAgeSec: +(0.6 + Math.random() * 2.4).toFixed(1),
          kbars: nextBars,
          strategies: updatedStrategies,
        });
      },

      toggleStrategy: (id) =>
        set((s) => ({
          strategies: s.strategies.map((st) =>
            st.id === id ? { ...st, enabled: !st.enabled } : st
          ),
        })),

      resetStrategyLedger: () =>
        set({
          strategies: INITIAL_STRATEGIES,
          simTrades: [],
          eventLog: [`${new Date().toTimeString().slice(0, 8)} SIM LEDGER RESET`],
        }),

      runMockSkcomCheck: () =>
        set((s) => ({
          checks: s.checks.map((c, idx) => ({
            ...c,
            passed: idx === 1 || idx === 3,
            detailZh:
              idx === 1
                ? "SIM-ENGINE 模擬流正常"
                : idx === 3
                  ? "僅瀏覽器示範設定"
                  : "需本機 Windows SKCOM DLL",
            detailEn:
              idx === 1
                ? "SIM-ENGINE stream active"
                : idx === 3
                  ? "Browser demo config only"
                  : "Requires local Windows SKCOM DLL",
          })),
        })),

      runMockCertLookup: () =>
        set({
          certLookupResult:
            "Subject: CN=DEMO_CAPITAL_USER · Thumbprint: 4F8A-22E1-B890-9C21 · Expires: 2028-06-30 (Browser Mock)",
        }),

      saveRegistration: (accountId, certPath, autoLoginDaily) =>
        set({ accountId, certPath, autoLoginDaily }),

      loginUser: (accountId, certPath, autoLoginDaily, email, name) =>
        set((s) => ({
          accountId: accountId || "FC-TW-008421",
          certPath,
          autoLoginDaily,
          userEmail: email || s.userEmail,
          userName: name || s.userName,
          isLoggedIn: true,
          agreementAccepted: true,
        })),

      logoutUser: () => set({ isLoggedIn: false }),

      togglePrivacyMode: () => set((s) => ({ privacyMode: !s.privacyMode })),

      setAgreementAccepted: (agreementAccepted) => set({ agreementAccepted }),
    }),
    {
      name: "financecap-sim-v3",
      partialize: (s) => ({
        lang: s.lang,
        theme: s.theme,
        orders: s.orders,
        accountId: s.accountId,
        certPath: s.certPath,
        autoLoginDaily: s.autoLoginDaily,
        isLoggedIn: s.isLoggedIn,
        privacyMode: s.privacyMode,
        agreementAccepted: s.agreementAccepted,
      }),
    }
  )
);
