<div align="center">

# FinanceCap-tw

**Taiwan Stock-Futures Arbitrage Terminal, Basis Monitor & Strategy Simulation Suite**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://finance-cap-tw.vercel.app/)
[![CI](https://github.com/srahul04/FinanceCap-tw/actions/workflows/ci.yml/badge.svg)](https://github.com/srahul04/FinanceCap-tw/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-15.5-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](./Dockerfile)

*Re-created by **Rahul Sangaramahalingam***

</div>

---

## Important Links

| Live App | Walkthrough | Metrics (EN) | Metrics (繁中) | Source & CI |
| :---: | :---: | :---: | :---: | :---: |
| <a href="https://finance-cap-tw.vercel.app/" target="_blank" rel="noopener noreferrer">Vercel</a> | <a href="./Walkthrough.md" target="_blank" rel="noopener noreferrer">Walkthrough.md</a> | <a href="./FINANCE_METRICS.md" target="_blank" rel="noopener noreferrer">FINANCE_METRICS.md</a> | <a href="./FINANCE_METRICS_ZH.md" target="_blank" rel="noopener noreferrer">FINANCE_METRICS_ZH.md</a> | <a href="https://github.com/srahul04/FinanceCap-tw" target="_blank" rel="noopener noreferrer">GitHub</a> · <a href="https://github.com/srahul04/FinanceCap-tw/actions" target="_blank" rel="noopener noreferrer">Actions</a> |

---

## Key Betterments Over Reference Baseline

Every core trading workflow was preserved honestly while upgrading usability, pricing depth, risk safety, and engineering quality:

| Area | Previous Baseline | **New Betterment (This Build)** | Impact |
| :--- | :--- | :--- | :--- |
| **Deployment** | Local Windows only (3 separate ports) | **Unified cloud app (<a href="https://finance-cap-tw.vercel.app/" target="_blank" rel="noopener noreferrer">Vercel</a>) + Docker** | **1-link access** on any OS |
| **Stock Universe** | Limited demo tickers | **30 major Taiwan stocks & futures** + mini (`100sh`) contracts | **Full sector view** (Semis, AI, Finance, Shipping) |
| **Pricing Depth** | Basic basis & net return | **Cost-of-Carry Fair Value (`F*`), `F-F*` gap, break-even basis & full TWD fee waterfall** | **Transparent profit math** |
| **Market Data** | Live SKCOM DLL required | **Parallel <a href="https://openapi.twse.com.tw/" target="_blank" rel="noopener noreferrer">TWSE</a> + <a href="https://openapi.taifex.com.tw/" target="_blank" rel="noopener noreferrer">TAIFEX</a> EOD sync** + fallback `SIM-ENGINE` | **Works with 0 API keys** |
| **Risk & Reporting** | Kill Switch & manual confirm | **Daily Loss Cap auto-breaker, 4 scenario modes, PDF report export & CSV export** | **Instant demo & audit trail** |
| **Strategy Backtest** | Single-run CSV backtest | **5-combo Parameter Sweep, Sharpe & Sortino proxies, live OHLC crosshair chart** | **Faster rule comparison** |
| **Language & UX** | Traditional Chinese only | **Instant bilingual switch (`繁中 / EN`)**, custom dark/light dropdowns & `/login` demo | **Global + Taiwan ready** |
| **Quality & Security** | Manual checks | **Vitest tests, GitHub Actions CI, HSTS headers, rate limiting & bilingual metric guides** | **Verified on every push** |

---

## Overview

**FinanceCap-tw** is an independent, bilingual (`繁體中文` / `English`) web re-engineering of a 3-module Taiwan stock-futures arbitrage workstation originally tied to Windows <a href="https://www.capital.com.tw/" target="_blank" rel="noopener noreferrer">Capital Securities SKCOM</a>.

It does **not** predict stock prices. It computes real-time executable spread profit after fees and taxes across **30 Taiwan equities & single-stock futures**, enforces risk controls, and simulates rule-based futures strategies safely inside a browser without requiring brokerage API keys.

---

## Interface Preview

<table>
  <tr>
    <td width="50%">
      <img src="./docs/screenshots/01-arb-terminal-en.png" alt="Arbitrage Terminal (English)" />
      <br /><sub><b>Arb Terminal (EN):</b> 30-stock scanner, executable basis, F-F* gap, margin & daily loss cap.</sub>
    </td>
    <td width="50%">
      <img src="./docs/screenshots/02-arb-terminal-zh.png" alt="Arbitrage Terminal (Traditional Chinese)" />
      <br /><sub><b>Arb Terminal (繁中):</b> Instant Traditional Chinese toggle matching Taiwan brokerage terms.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./docs/screenshots/03-strategy-sim.png" alt="Strategy Simulator" />
      <br /><sub><b>Strategy Sim (SIM ONLY):</b> Live TMF00 1-min candlesticks, event log & CSV backtester.</sub>
    </td>
    <td width="50%">
      <img src="./docs/screenshots/04-login.png" alt="Brokerage Login Demo" />
      <br /><sub><b>Login Demo:</b> Clean brokerage sign-in UX with password rules & cert lookup mock.</sub>
    </td>
  </tr>
</table>

---

## Key Features

- **Arb Terminal (<a href="https://finance-cap-tw.vercel.app/" target="_blank" rel="noopener noreferrer">`/`</a>):** Executable bid/ask basis (`可成交價差`), cost-of-carry fair value (`F*`), sortable columns, sector filters, **Contract Detail Drawer** (full TWD fee/tax waterfall), daily loss circuit breaker, Kill Switch, manual `SIM` order blotter, and **PDF report export**.
- **Market Watch (<a href="https://finance-cap-tw.vercel.app/market" target="_blank" rel="noopener noreferrer">`/market`</a>):** Spot vs. futures comparison (standard `2,000`-share & mini `100`-share contracts), DTE, OI, volume, `停券` short-halt flags, shareholder meetings, and sparklines.
- **Strategy Simulator (<a href="https://finance-cap-tw.vercel.app/strategy" target="_blank" rel="noopener noreferrer">`/strategy`</a>):** Strictly **`SIM ONLY`**. Live-synced `TMF00` candles with crosshair OHLC readout, rule-based strategies (`trend_v12`, `ma_cross_demo`), CSV backtester, equity curve, Sharpe/Sortino proxies, parameter sweep grid, and CSV export.
- **Guide & Downloads (<a href="https://finance-cap-tw.vercel.app/guide" target="_blank" rel="noopener noreferrer">`/guide`</a>):** Plain-language metrics reference, Taiwan fee/tax baseline, interactive spread profit calculator, and **Windows (`.exe`) / macOS (`.dmg`) / PWA** download links.
- **Account, Login & Terms (<a href="https://finance-cap-tw.vercel.app/login" target="_blank" rel="noopener noreferrer">`/login`</a> · `/account` · `/terms`):** Optional **Supabase Auth** (with seamless demo fallback), personalized portfolio & margin dashboard, **Privacy Mode** balance masking, Taiwan Futures Risk Disclosure agreement gate, and support portal (`support@financecap.com`).
- **TWSE + TAIFEX EOD Sync (`/api/market-seed`):** Cached parallel fetch from official spot & futures daily settlement snapshots with automatic fallback to `SIM-ENGINE`.

---

## Benchmark: Capital SKCOM vs. Public Open Data

> Public exchange Open Data is **not** a replacement for Capital SKCOM. Exchange APIs provide **end-of-day (EOD) snapshots**, while SKCOM provides **sub-second live ticks, 5-level order books, and real execution**.

**TABLE I**  
*Operational Comparison of Market-Data and Execution Backends*

| Parameter | Capital SKCOM (`SKCOM.dll`)<sup>a</sup> | TWSE + TAIFEX Open Data<sup>b</sup> | Built-In `SIM-ENGINE`<sup>c</sup> |
| :--- | :---: | :---: | :---: |
| **Primary Role** | Live trading & intraday feed | Daily EOD price & OI seeding | Real-time simulated stream |
| **Update Rate** | Push tick (~50 to 300 ms) | Daily EOD (cached 3,600 s) | 2.4 s client interval |
| **Order-Book Depth** | 5-level bid/ask (`五檔`) | None (OHLC / settlement) | Synthetic top-of-book |
| **Live Basis Stream** | Yes (paired spot + futures) | No (daily close/settlement) | Yes (simulated pairs) |
| **Order Execution** | Live routing + callbacks | Read-only | SIM manual confirm |
| **Runtime** | Windows + COM + `.pfx` CA | Serverless HTTP (<a href="https://finance-cap-tw.vercel.app/" target="_blank" rel="noopener noreferrer">Vercel</a>) | Any modern browser |
| **Cost / Auth** | Brokerage account + API | Free, no API key | Free, no API key |
| **Typical Latency** | 50 to 300 ms | 250 to 900 ms (cold EOD) | < 1 ms (in-memory) |

<sub><sup>a</sup>Capital Securities Windows COM reference figures. <sup>b</sup>Measured via <code>/api/market-seed</code> querying <a href="https://openapi.twse.com.tw/" target="_blank" rel="noopener noreferrer">TWSE OpenAPI</a> and <a href="https://openapi.taifex.com.tw/" target="_blank" rel="noopener noreferrer">TAIFEX OpenAPI</a> in parallel (5 s timeout). <sup>c</sup>Client-side simulation in <code>src/store/useAppStore.ts</code>.</sub>

---

## Security & Production Audit

| ID | Control | Status | Summary |
| :-: | :--- | :---: | :--- |
| S-01 | Hide API keys | 🟢 Pass | Zero secrets in repo or client bundle; server-side public fetch only. |
| S-02 | Passwords off GitHub | 🟢 Pass | Private notes & reference images moved to gitignored `reference/`. |
| S-03 | Lock admin routes | 🟢 Pass | No admin panel; `LIVE` mode locked behind `--skcom-check`. |
| S-04 | Proper login | 🟡 Scope | `/login` demonstrates brokerage UX only; real auth requires Windows SKCOM + CA cert. |
| S-05 | Per-user data isolation | 🟢 Pass | Simulation state stored strictly in browser `localStorage`. |
| S-06 | Input validation | 🟢 Pass | Bounded lots (`1-50`), loss cap (`5k-500k`), finite CSV parsing, live password rules. |
| S-07 | Rate limiting | 🟢 Pass | Per-IP limiter on `/api/market-seed` (`20 req / 60 s`, HTTP `429`). |
| S-08 | HTTPS everywhere | 🟢 Pass | TLS via <a href="https://finance-cap-tw.vercel.app/" target="_blank" rel="noopener noreferrer">Vercel</a> + `HSTS` preload header. |
| S-09 | Password encryption | 🟢 Spec | No real passwords stored; Windows companion specifies DPAPI (`CryptProtectData`). |
| S-10 | Lock down database | 🟢 Pass | No exposed DB or `service_role` key; RLS required if <a href="https://supabase.com/" target="_blank" rel="noopener noreferrer">Supabase</a> is added. |
| S-11 | Daily backups | 🟡 Scope | One-click CSV export available; automated DB backups apply in v2. |
| S-12 | Debug mode off | 🟢 Pass | `poweredByHeader: false`, production build (`NODE_ENV=production`). |
| S-13 | Hide internal errors | 🟢 Pass | Sanitized JSON errors; zero stack traces leaked. |
| S-14 | Package hygiene | 🟡 Track | Core stack current (`next@15.5`, `react@19.3`, `ts@5.9`); Recharts v2 to v3 tracked. |
| S-15 | Remove unused code | 🟢 Pass | Clean modular layout under `src/`. |
| S-16 | Headers & CI check | 🟢 Pass | `HSTS`, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, <a href="https://github.com/srahul04/FinanceCap-tw/actions" target="_blank" rel="noopener noreferrer">GitHub Actions CI</a>. |

---

## Project Structure

```text
FinanceCap-tw/
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Arb Terminal (:8767)
│   │   ├── market/page.tsx          # Market Watch (:8766)
│   │   ├── strategy/page.tsx        # Strategy Sim & Backtester (:8768)
│   │   ├── guide/page.tsx           # Metrics Guide, Calculator & Downloads
│   │   ├── account/page.tsx         # Portfolio, Funds & Privacy Mode
│   │   ├── terms/page.tsx           # Taiwan Risk Disclosure & Agreement
│   │   ├── login/page.tsx           # Brokerage Login (Supabase + Demo)
│   │   └── api/market-seed/route.ts # Cached TWSE + TAIFEX EOD Proxy
│   ├── components/                  # AppShell, CandlestickChart, PWA, Modals
│   ├── lib/                         # Basis math, fee waterfall, 30-stock dataset, i18n, Supabase
│   ├── store/                       # Zustand live simulation & auth store
│   └── types/                       # Shared TypeScript interfaces
├── desktop/                         # Electron wrapper (Windows .exe & macOS .dmg)
├── public/                          # PWA manifest icons, service worker & avatar
├── tests/math.test.ts               # Vitest unit tests
├── docs/screenshots/                # README preview screenshots (4 max)
├── Dockerfile & docker-compose.yml  # Standalone production container
└── .github/workflows/               # CI verification & desktop release builds
```

---

## Quick Start & Docker

**Local Development**
```bash
git clone https://github.com/srahul04/FinanceCap-tw.git
cd FinanceCap-tw
npm install && npm test && npm run dev
```

**Docker**
```bash
docker compose up --build
```
Open `http://localhost:3000`.

---

## Limitations & Future Scope

- **Missing by design:** Live `SKCOM.dll` feed, real Windows DPAPI / Certificate Store inspection, startup Watchdog, and live order routing.
- **Future scope:** Local Windows COM bridge (or SinoPac Shioaji adapter), 5-level order-book depth/legging risk, calendar-spread (`01` vs. `02`) scanner, and optional <a href="https://supabase.com/" target="_blank" rel="noopener noreferrer">Supabase</a> persistence.

---

## Project Report Summary

An 8-page technical project report covering problem statement, reference 3-port baseline analysis, **SKCOM vs. TWSE/TAIFEX OpenAPI** benchmarks, unidirectional 4-layer architecture, full Taiwan pricing equations with a worked numerical example (`3260 ADATA / NDF01`), implemented modules, security audit, and final verification results (`4/4` unit tests, `0` type errors, `13/13` routes, `0` secret leaks).

| Report Section | Highlights |
| :--- | :--- |
| **1. Problem & Objectives** | Platform lock-in, credential barriers, risk transparency gaps |
| **2. API Benchmark** | Capital SKCOM (`50-300 ms` push) vs. TWSE+TAIFEX EOD (`3,600 s` cache) vs. `SIM-ENGINE` |
| **3. Architecture** | Unidirectional 4-layer flow: Data Sources -> Zustand Store -> Engine -> Active Pages |
| **4. Mathematical Model** | Executable basis, `F*` cost-of-carry (`2.1%`), `0.3%` spot tax, `0.002%` futures tax, break-even |
| **5. Modules & Packaging** | 7 routes, installable PWA, Docker container, Windows `.exe` & macOS `.dmg` CI |
| **6. Verification & Security** | Vitest `4/4`, `tsc` `0` errors, `13/13` routes, HSTS headers, rate limiting, zero leaked keys |

---

<div align="center">
  <sub>© 2027 Rahul Sangaramahalingam · Re-created for Educational Simulation Only</sub>
</div>
