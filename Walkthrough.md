# FinanceCap-tw: Beginner-Friendly Project Guide

Welcome to **FinanceCap-tw**. This guide explains how the platform works in simple, everyday language so any reader can understand the finance concepts, safety features, and technology behind it.

- **Live Web App:** <a href="https://finance-cap-tw.vercel.app/" target="_blank" rel="noopener noreferrer">finance-cap-tw.vercel.app</a>
- **Source Code:** <a href="https://github.com/srahul04/FinanceCap-tw" target="_blank" rel="noopener noreferrer">github.com/srahul04/FinanceCap-tw</a>
- **Re-created by:** Rahul Sangaramahalingam

---

## 1. What Is FinanceCap-tw?

**FinanceCap-tw** is a web-based simulation dashboard for **Taiwan stock and futures arbitrage**.

- It does **not** predict future stock prices using AI.
- It compares two prices for the same company at the same time:
  - **Spot Price:** Buying or selling the actual company share today.
  - **Futures Price:** A contract agreeing to buy or sell that share on a fixed future date.
- The gap between those two prices is called the **basis** (價差 / spread).
- When the gap is larger than trading fees and taxes, an arbitrage opportunity may exist.

### Simple Everyday Example
Suppose a share trades at **NT$300** in the stock market, and its matching futures contract trades at **NT$290**.  
If total commissions and taxes cost **NT$2**, there is still an **NT$8** spread difference. FinanceCap-tw automatically scans **30 major Taiwan equities** to calculate these net differences safely using **simulated money (`SIM`)**.

---

## 2. Project Objectives

- **Make arbitrage transparent:** Show exact executable spreads, commissions, taxes, and margin requirements clearly.
- **Zero financial risk:** Let users test orders, circuit breakers, and historical strategies with **no brokerage account or real money**.
- **Strict safety separation:** Keep **SIM (practice)** clearly separated from **LIVE (real money)**, with live trading locked by default.
- **Easy access:** Run directly in any browser with instant **Traditional Chinese (`繁體中文`)** and **English (`EN`)** switching.

---

## 3. Background Findings: Reference System & Market APIs

The design draws from a 3-port Windows trading workflow (`:8766`, `:8767`, `:8768`) built around Capital Securities' SKCOM API, alongside a comparison of freely available public data feeds:

- **Public Exchange APIs (TWSE & TAIFEX OpenAPI):** Free and require no account, providing official **end-of-day (EOD)** closing stock prices, futures settlement prices, and open interest. They cannot supply live sub-second order books or place trades.
- **Brokerage APIs (e.g., Capital SKCOM):** Require an active brokerage account and Windows runtime, providing live push ticks (~50 to 300 ms), 5-level order books (`五檔`), fill callbacks, and real order execution.
- **Hybrid Approach Used Here:** FinanceCap-tw fetches real official **TWSE + TAIFEX EOD** snapshots via `/api/market-seed` and runs a client-side **`SIM-ENGINE`** tick stream so everything remains interactive, free, and safe in the cloud.

---

## 4. Platform Modules

All pages share a top navigation bar with **language switching (`繁中 / EN`)**, **Light/Dark themes**, **market scenario selector**, **Account/Cert Check modal**, and an emergency **Kill Switch**.

### Arb Terminal (`/` · mirrors `:8767`)
- **KPI Strip:** Displays `SIM Realized PnL`, `Arb Candidates` (`Net > 0` out of 30), `Best Annualized %`, `LIVE Ledger` (always locked at `0`), and `SKCOM Pre-Flight` (`0 / 5`).
- **30-Stock Arbitrage Scanner:** Covers Taiwan Semiconductors, Electronics/AI, Financials, Shipping, and Telecom. Includes **sector filters** and **sortable columns** (`Exec Basis`, `F-F*`, `Net/Lot`, `Ann%`, `Margin`).
- **Contract Detail Drawer:** Click any row to inspect its exact TWD profit/loss waterfall (`Gross PnL` minus `Spot Fee`, `0.3% Securities Tax`, and `Futures Fee/Tax`), theoretical **Fair Value (`F*`)**, **Break-Even Basis**, and margin/short balances.
- **Order Blotter & PDF Report:** Stage simulated orders with manual confirmation. Select one or more logged orders and click **Export PDF** to generate a printable technical simulation report (clearly marked *Simulated Data - Not Real Execution*).
- **Safety Controls:** Includes **Est. Margin Used**, a **Daily Loss Cap** that auto-trips the Kill Switch, **Duplicate Quote Alerts**, and a **1.2-second Hold-to-Confirm** clear button.

### Market Watch (`/market` · mirrors `:8766`)
- Side-by-side spot and single-stock futures monitor (`2,000`-share standard and `100`-share mini contracts).
- Tracks days to expiry (DTE), open interest, futures volume, **`停券` (short-halt)** warnings, shareholder meetings, margin/short utilization %, and inline trend sparklines.

### Strategy Sim (`/strategy` · mirrors `:8768`, `SIM ONLY`)
- Permanently locked to **simulation only** (no live order switch exists).
- **Live `TMF00` 1-Minute Candlestick Chart:** Built with TradingView Lightweight Charts, anchored to live local time with interactive crosshair OHLC/volume readout and calm `3.5s` refreshes.
- **Rule-Based Strategies:** `Trend Breakout v1.2 (trend_v12)` and `MA Cross Demo (ma_cross_demo)`.
- **CSV Backtester:** Load sample data or paste custom `datetime,open,high,low,close,volume` CSV rows to compute Total PnL, Win Rate, Max Drawdown, Profit Factor, Sharpe/Sortino proxies, an **Equity Curve**, and a **Parameter Sweep Grid** comparing 5 MA/stop-loss settings.

### Login Demo (`/login`)
- Minimal brokerage sign-in screen demonstrating account ID entry, live password strength checks, certificate path lookup, and daily auto-login option (*login only, never auto-trades*). No credentials ever leave the browser.

### Architecture Flowchart (`/architecture`)
- Clean, clickable 4-layer flowchart showing only the active modules in this project:
  `Data Sources` -> `Live State Bus (Zustand)` -> `Calculation Engine` -> `Active Pages`.

---

## 5. Key Formulas (Plain Language)

- **Last Basis:** `Futures Price - Spot Price`
- **Executable Basis (`可成交價差`):**
  - *Reverse Arb (Short Spot + Long Futures):* `Spot Bid - Futures Ask`
  - *Forward Arb (Long Spot + Short Futures):* `Futures Bid - Spot Ask`
- **Fair Value (`F*`):** `Spot × (1 + 2.1% × Days / 365)`
- **Mispricing:** `Futures Price - F*`
- **Net Profit per Lot:** `Gross Spread - Spot Commission - 0.3% Stock Tax - Futures Fee - Futures Tax`
- **Annualized Return (%):** `(Net Profit / Est. Margin) × (365 / Days) × 100`

---

## 6. Market Scenarios (Built-In Testing Modes)

Switch scenarios from the top bar to see how risk controls respond across all pages:
- **Normal Market:** Baseline realistic price ticks and spreads.
- **Volatility Spike:** Wider price swings and faster `TMF00` movement.
- **Short-Squeeze:** Highlights short-halted (`停券`) contracts across `/` and `/market`.
- **Duplicate Quote:** Simulates cross-wired symbol feeds (`3324` and `6770`) to trigger feed-integrity warnings.

---

## 7. Technology Stack

| Tool | Simple Role |
| :--- | :--- |
| **Next.js 15 & React 19** | Web framework connecting pages, live updates, and the EOD API route. |
| **TypeScript 5.9** | Adds strict type checking to reduce math and data bugs. |
| **Tailwind CSS 4.3** | Clean responsive styling for Light and Dark modes. |
| **Zustand 5** | Shared browser state keeping all pages synchronized. |
| **TradingView Lightweight Charts** | Fast interactive `TMF00` candlestick and volume charting. |
| **Recharts** | Annualized return bar chart and backtest equity curve. |
| **PapaParse** | Browser-based CSV reader for historical backtesting. |
| **Vitest & GitHub Actions** | Automated math tests and continuous build checks. |
| **Docker & Vercel** | Portable container packaging and HTTPS cloud hosting. |

---

## 8. Security & Limitations

- **Zero exposed secrets:** No API keys, passwords, or `.pfx` certificates exist in the repository.
- **Browser-local state:** Simulated orders and settings live strictly inside each user's own browser (`localStorage`).
- **API protection:** `/api/market-seed` applies per-IP rate limiting (`20 req / 60s`), timeouts, and sanitized error responses.
- **HTTP security headers:** `HSTS`, `nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy` enabled.
- **Known limitations:** Live brokerage push ticks, Windows DPAPI local encryption, OS Certificate Store lookup, and real-money order routing are outside browser scope and remain locked until verified locally with `--skcom-check`.
