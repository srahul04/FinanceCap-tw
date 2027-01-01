# FinanceCap — Project Walkthrough & Master Plan

> **Living Document:** Tracks architecture, design, APIs, decisions, and build progress. Updated at every milestone.
>
> **Status:** Complete & Verified — All 4 routes, micro-interactions, tests, and production build passed  
> **Last Updated:** 2027-01-01

---

## 1. Project Scope & Strategy

We are rebuilding the **Taiwan Stock–Futures Arbitrage, Market Monitor & Strategy Simulation Suite** shown in the 3 screenshots and described in [req.txt](./req.txt) — **fully functional up through the `SIM` (simulation & backtesting) layer**, deployable on **Vercel or Netlify** with no SKCOM API keys required.

Because official **Capital Securities (群益) SKCOM** requires a real brokerage account, CA certificate (`.pfx`), and Windows COM DLLs, the project is cleanly split into:

1. **Web Platform (Build Now — Vercel/Netlify):**  
   A grand, animated, bilingual glassmorphism trading suite covering all 3 modules (`Market Watch`, `Arb Terminal`, `Strategy Sim & Backtester`), powered by a **realistic live tick simulator** (optionally seeded by free TWSE/TPEx/TAIFEX open data) plus an **interactive Windows Security & SKCOM Spec simulator** demonstrating every requirement from `req.txt`.
2. **Windows SKCOM Companion (Architecture Ready — Future Live Plug-In):**  
   Clean adapter contract + technical specification for the local Windows service (`SKCOM.dll`, DPAPI encryption, Windows Certificate Store lookup, daily auto-login watchdog, `--skcom-check` 5-point gate, and double-click launcher).

---

## 2. Architecture Pivot: Local Ports → Unified Cloud Web App

Instead of 3 separate local Python servers (which Vercel/Netlify cannot host as persistent processes), we use **one Next.js (App Router, TypeScript) app** with a unified navigation shell mirroring the original 3 ports:

| Original Port | New Route | Module Name | Core Capabilities |
| :--- | :--- | :--- | :--- |
| `:8767` (Main) | `/` (or `/arb`) | **Arb Terminal (`期現下單機`)** | 🟢 `SIM` / 🔴 `LIVE (Locked)` header badge, executable bid/ask basis (`可成交價差`), forward/reverse arb detection, net/annualized return, margin & SBL columns, duplicate-quote sanity warning, Kill Switch, Flatten All, per-order confirmation modal, separate SIM/LIVE PnL & order blotter, **Login / DPAPI / Cert Lookup Demo Drawer**, and `--skcom-check` 5-point checklist. |
| `:8766` | `/market` | **Market Watch (`看盤`)** | Real-time stock vs. single-stock futures basis scanner (`現股`, `期貨`, `價差`, `價差%`, `剩餘天數`, OI, volume), `停資停券` red alert, `股東會` dates, margin/short balances & utilization %, mini vs. standard (`100股`) contracts, inline spread sparklines. |
| `:8768` | `/strategy` | **Strategy Sim (`策略模擬`)** | Strictly **`SIM ONLY`** runner on `TMF00` with live candlestick chart, 60s K-bar counter, `報價年齡` staleness badge, position cap (`10口`), emergency stop, flatten, reset, pluggable strategies (`trend_v12`, `ma_cross_demo`), live event log, trade blotter, and **CSV Backtester** (upload/paste/synthetic demo). |
| *New* | `/architecture` | **System Blueprint** | Interactive diagram explaining how the web suite connects to the future Windows SKCOM/DPAPI companion — tailored for presenting to your professor. |

---

## 3. Dual-Language & Market Color System

Instant **header language toggle** with zero page reload:

- **繁體中文 (TW Mode):** Traditional Chinese labels with light English tickers/numbers (`NDF01`, `TMF00`, `SKCOM`, `SIM`), matching real Taiwan brokerage terminals.
- **English (Global Mode):** Full English UI, metrics, tooltips, and explanations for a global audience.
- **Smart P&L Color Convention (switchable!):**
  - 🇹🇼 **Taiwan mode:** Red = Up / Profit, Green = Down / Loss
  - 🌍 **Global mode:** Green = Up / Profit, Red = Down / Loss
  *(Huge bonus detail that shows real Taiwan finance domain understanding.)*

---

## 4. Visual Design: Glassmorphism, Themes & Animations

- **Theme Support:**
  - **Dark Glass (Default):** Deep navy/obsidian ambient gradient mesh, frosted translucent panels (`backdrop-blur-xl`, subtle `1px` light border), crisp glowing accents.
  - **Light Glass:** Clean ice/silver atmospheric backdrop, bright frosted white panels, sharp slate typography.
- **Typography:** Clean sans-serif UI + **`tabular-nums` monospace** for all prices, spreads, percentages, and PnL so live ticks never jitter horizontally.
- **Animations (Framer Motion — tasteful & snappy):**
  - Smooth shared-layout tab indicator & route transitions.
  - Subtle **green/red tick flash** when bid/ask updates.
  - Live pulsing connection status indicator & animated KPI counters.
  - Spring-animated modals (manual order confirmation, `--skcom-check` runner, Login/Cert drawer) and slide-over panels.
  - Respects `prefers-reduced-motion` and keeps large tables buttery smooth.

---

## 5. Charts & Data Visualizations

| Library | Where Used | Chart Types |
| :--- | :--- | :--- |
| **TradingView `lightweight-charts`** | `/strategy` | Real-time `TMF00` **Candlestick (K-bar) chart** + volume histogram + **entry/exit buy/sell markers** + interactive backtest replay chart. |
| **Recharts** | `/arb`, `/market`, `/strategy` | **Annualized Return %** bar chart (top arb opportunities), **Basis Spread %** distribution, **Equity Curve & Drawdown** area chart (live sim + backtest), **Margin/Short Utilization** radial/bar indicators, and compact **sparklines** inside table rows. |

---

## 6. Tech Stack & Hosting

- **Framework:** **Next.js (App Router, TypeScript)** — deploys natively to **Vercel** (and Netlify) with zero extra config.
- **Styling:** **Tailwind CSS** + CSS variables for Dark/Light Glassmorphism + TW/Global P&L colors.
- **State & Persistence:** **Zustand** (or React Context) + `localStorage` for sim ledger, orders, language, theme, and strategy settings.
- **Animations:** **Framer Motion**.
- **Icons:** **Lucide React**.
- **Charts:** **`lightweight-charts`** (TradingView) + **`recharts`**.
- **CSV Parsing:** **`papaparse`** (fast client-side backtester upload/paste with `#` comment stripping).
- **Unit Tests:** **Vitest** (financial math: basis, executable spread, fees/tax, annualized return, stop-loss, backtest parity).

---

## 7. Backend & API Options (Supabase + Free Public Market APIs)

### Do You Need Supabase?
- **No — not required for v1!** `localStorage` handles sim accounts, orders, settings, and backtest history cleanly and runs instantaneously on Vercel/Netlify with zero backend overhead.
- **Optional v2 (when worth adding):** Use Supabase only if you want **cloud-persisted trade history**, **user accounts/login**, **shareable backtest results**, or **cached daily TWSE/TPEx snapshots**.
- **⚠️ Security Rule:** **Never paste your Supabase secret / `service_role` key into chat.** If we ever enable Supabase, you will put keys only in `.env.local` and your Vercel/Netlify dashboard environment variables (with Row Level Security enabled and only the public `anon` key exposed client-side).

### Free Real-Data APIs (No SKCOM Needed)
| Source | Endpoint / Type | What It Gives Us | Proxy Note |
| :--- | :--- | :--- | :--- |
| **TWSE Open Data** | `openapi.twse.com.tw` (JSON) | Official Taiwan listed daily prices, margin/short balances (`融資融券`), corporate data | Fetch via Next.js Route Handler (avoids browser CORS) with graceful fallback to built-in snapshot |
| **TPEx Open Data** | `www.tpex.org.tw/openapi/` (JSON) | OTC Taiwan stocks daily quotes & margin data | Server-side cached route handler |
| **TAIFEX Open Data** | `openapi.taifex.com.tw` (JSON/CSV) | Futures daily quotes, open interest, settlement reference | Server-side cached route handler |
| **FinMind API (optional free tier)** | REST JSON | Historical Taiwan stock/futures K-bars for richer backtests | Optional env token |

> **Honest Limitation:** None of these free public APIs provide sub-second SKCOM Level-1 futures order books. So our **live tick engine** streams realistic simulated bid/ask updates (seeded from real TWSE/TAIFEX reference prices when available) and clearly labels the feed source (`SIM-ENGINE` vs. `TWSE-EOD-SEEDED`).

---

## 8. Key Recommendations Included in This Plan

1. **Simulated Market Scenarios Switcher:** Buttons to test your demo live in front of your professor:
   - *Normal Market* • *High Volatility Spike* • *Short-Squeeze / `停券` Event* • *Stale Quote Alert* • *Duplicate Quote Error (`6770`/`3324` style check)*
2. **Professor-Friendly Guided Tooltips:** Hover over any metric (`可成交價差`, `逆:空現+多期`, `年化%`, `券差`, `DPAPI`, `--skcom-check`) for a plain-language explanation in either 繁體中文 or English.
3. **Interactive `--skcom-check` & Windows Security Simulator:** Visually steps through the 5 pre-flight checks (`連線`, `報價`, `回報`, `帳號設定`, `下單欄位驗證`) so you can demonstrate why `LIVE` stays locked without real credentials.
4. **Exportable Reports:** One-click CSV/PDF export of simulated trades and backtest results.
5. **Clear Security Disclaimer Badge on Login/Cert Demo:** Explicitly states that real DPAPI encryption and Windows Certificate Store lookup require the local Windows companion app — the web demo simulates the UX only and never transmits real passwords.

---

## 9. Phased Build Plan

- [ ] **Phase 0 — Plan Sign-Off (Current)**
  - Confirm Next.js + Glassmorphism + Bilingual + optional Supabase stance.
- [x] **Dependencies & Configs Installed**
  - System tools verified: Node `v24.15.0`, npm `11.12.1`, Git `2.51.0`, Python `3.12.10`.
  - Installed: `next@15.5.31`, `react@19.3.1`, `tailwindcss@4.3.5`, `typescript@5.9.3`, `framer-motion@12.43.0`, `lightweight-charts@5.4.0`, `recharts@2.15.4`, `lucide-react@0.511.0`, `papaparse@5.7.2`, `zustand@5.1.1`, `vitest@3.2.7`.
  - Base configs created: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `.gitignore`.
- [x] **Phase 1 — Foundation & Design System** (Symmetrical, non-boxy open canvas, hairline dividers, Light/Dark circular reveal, `繁中 / EN` only, standard green=positive/red=negative colors, zero AI elements)
- [x] **Phase 2 — Shared Quant Engine & Mock/Real-Seeded Feed** (`src/lib/math.ts`, `src/lib/data.ts`, `src/store/useAppStore.ts`, `src/lib/i18n.ts`)
- [x] **Phase 3 — Arb Terminal (`/` — `:8767` equivalent)**
- [x] **Phase 4 — Market Watch (`/market` — `:8766` equivalent)**
- [x] **Phase 5 — Strategy Sim & Backtester (`/strategy` — `:8768` equivalent)**
- [x] **Phase 6 — System Blueprint (`/architecture`), Tests & Deploy Prep** (Vitest 3/3 passed, `tsc --noEmit` 0 errors, `next build` passed)

---

## 10. Quick Questions Before We Start Phase 1

1. **Hosting choice:** Vercel (recommended for Next.js) or Netlify?
2. **Default startup view:** Open in **繁體中文 (TW)** or **English (Global)** by default? (Both are 1 click away in the header.)
3. **Supabase:** Skip Supabase for v1 and use fast local persistence (`localStorage`), keeping it ready as an optional v2 upgrade?
4. **Live public data seeding:** Include the optional Next.js API route to fetch daily **TWSE/TPEx/TAIFEX** reference data (with seamless fallback to realistic mock data if an endpoint is slow/blocked)?

---

## Change Log

- **2027-01-01 (v1):** Initial walkthrough created for local 3-port Python/FastAPI suite from screenshots + `req.txt`.
- **2027-01-01 (v2):** Re-architected for **Vercel/Netlify cloud hosting** using **Next.js (TypeScript) + Glassmorphism (Dark/Light) + Framer Motion + TradingView Lightweight Charts & Recharts + Bilingual (繁體中文 / English) + TW/Global P&L colors**, scoped cleanly through the **`SIM` layer** with optional free TWSE/TPEx/TAIFEX data seeding and explicit Supabase/security guidance.
- **2027-01-01 (v2.1):** Locked **zero AI elements/branding** (`AI操盤` → `Trend Breakout v1.2` / `趨勢突破 v1.2`) and generated the standalone interactive first-impression UI preview artifact.
- **2027-01-01 (v2.2):** Installed all npm dependencies and created base Next.js/TypeScript/Tailwind configuration files.
- **2027-01-01 (v3.0):** Replaced boxed glass UI with symmetrical, non-boxy open-canvas Next.js (TypeScript) app. Kept ONLY **`繁中 / EN`** language switch + standard green-up/red-down colors, integrated micro-interactions from `req.txt` (`/micro-interactions/` + `#01`, `#02`, `#03`, `#04`, `#07`, `#09`, `#11`), zero AI elements. All tests, typecheck, and `next build` passed.
