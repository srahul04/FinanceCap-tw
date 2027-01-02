# Finance Metrics & Taiwan Arbitrage Guide (English)

A beginner-friendly dictionary of every number, term, and formula shown in **FinanceCap-tw**, written specifically for the **Taiwan stock and futures market**.

- **Traditional Chinese Version:** <a href="./FINANCE_METRICS_ZH.md" target="_blank" rel="noopener noreferrer">FINANCE_METRICS_ZH.md</a>
- **Project Walkthrough:** <a href="./Walkthrough.md" target="_blank" rel="noopener noreferrer">Walkthrough.md</a>
- **Live Application:** <a href="https://finance-cap-tw.vercel.app/" target="_blank" rel="noopener noreferrer">finance-cap-tw.vercel.app</a>

---

## How Profit Works (Simple Flow)

```mermaid
flowchart LR
    A["Executable Basis<br/>(Real Bid/Ask Gap)"] --> B["Gross Profit<br/>Basis × Contract Size"]
    B --> C["Subtract Spot Fee<br/>+ 0.3% Stock Tax"]
    C --> D["Subtract Futures Fee<br/>+ 0.002% Fut Tax"]
    D --> E["Net Profit / Lot<br/>(TWD Kept)"]
    E --> F["Annualized Return %<br/>(Based on Margin & DTE)"]
```

> **Core Idea:** Arbitrage is **not** guessing whether a stock will go up or down. It measures the price gap between a **real share (spot)** and its **futures contract**, subtracts all fees and taxes, and checks whether a net profit remains.

---

## 1. Contract & Price Basics

### Spot Price (`現股` · Bid / Ask)
- **What it means:** The live price to buy or sell the actual company share on the <a href="https://www.twse.com.tw/" target="_blank" rel="noopener noreferrer">Taiwan Stock Exchange (TWSE)</a>.
- **Bid:** Highest price someone is willing to **buy** from you (the price you get if you sell immediately).
- **Ask:** Lowest price someone is willing to **sell** to you (the price you pay if you buy immediately).

### Futures Price (`期貨價` · Bid / Ask)
- **What it means:** The price of a contract on the <a href="https://www.taifex.com.tw/" target="_blank" rel="noopener noreferrer">Taiwan Futures Exchange (TAIFEX)</a> agreeing to settle that stock on a fixed expiry date.
- **Standard vs. Mini Contract Size:**
  - **Standard Single-Stock Futures:** **2,000 shares** (2 Taiwan lots).
  - **Mini Single-Stock Futures (`100sh`):** **100 shares** (used for high-priced stocks such as `2330 TSMC` or `2454 MediaTek` to lower the capital needed).

### Days to Expiry (`DTE` · `剩餘天數`)
- **What it means:** Calendar days remaining until the monthly futures settlement date (usually the 3rd Wednesday of the month).
- **Why it matters:** Fewer days left means you lock up margin capital for a shorter time, which increases the **annualized return %**.

---

## 2. Basis & Arbitrage Metrics

### Last Basis (`最後價差` / `價差%`)
- **Formula:** `Futures Mid - Spot Mid`  
  `Basis % = (Last Basis / Spot Mid) × 100`
- **Example:** Spot = `300.0`, Futures = `285.0` -> Last Basis = `-15.0` (`-5.00%`).

### Executable Basis (`可成交價差`)
- **Why it is better than Last Basis:** Midpoints cannot always be filled. Executable Basis uses the **real prices you can hit right now**:
  - **Reverse Arbitrage (`逆: 空現+多期` — Short Spot + Long Futures):** `Spot Bid - Futures Ask`
  - **Forward Arbitrage (`正: 多現+空期` — Long Spot + Short Futures):** `Futures Bid - Spot Ask`
- **Example (Reverse Arb on `3260 ADATA`):**
  - `Spot Bid` = `301.0`, `Futures Ask` = `283.5`
  - `Executable Basis` = `301.0 - 283.5 = +17.50 TWD / share`
  - `Gross Profit (1 standard lot of 2,000 shares)` = `17.50 × 2,000 = +35,000 TWD`

### Cost-of-Carry Fair Value (`F*` · `理論價`)
- **What it means:** What the futures contract *should* cost theoretically, factoring in financing interest until expiry (excluding future dividends in this simplified model).
- **Formula:** `F* = Spot × (1 + r × DTE / 365)` (using `r = 2.1%` annual carry rate).
- **Mispricing (`F - F*`):**
  - If `F - F*` is negative, futures are trading **cheap** relative to fair value.
  - If `F - F*` is positive, futures are trading **expensive** relative to fair value.

---

## 3. Fees, Taxes & Net Profit (Official Taiwan Rates)

Every trade in **FinanceCap-tw** deducts both stock-leg and futures-leg costs:

| Cost Item | Taiwan Official / Model Rate | Who Pays |
| :--- | :--- | :--- |
| **Spot Brokerage Fee** | Statutory max `0.1425%` per side (<a href="https://www.twse.com.tw/" target="_blank" rel="noopener noreferrer">TWSE</a>); modeled at `60%` discount | Buyer & Seller |
| **Securities Transaction Tax** | **`0.3%`** of stock trade value (<a href="https://www.twse.com.tw/" target="_blank" rel="noopener noreferrer">TWSE</a>) | Seller only |
| **Futures Commission** | Modeled flat **`40 TWD`** per lot per side | Buyer & Seller |
| **Futures Transaction Tax** | **`0.00002`** (`0.002%`) of contract value (<a href="https://www.taifex.com.tw/" target="_blank" rel="noopener noreferrer">TAIFEX</a>) | Buyer & Seller |

### Worked Example (`1` Standard Lot, `2,000` Shares at `301.0 / 283.5`)
- **Gross Spread Profit:** `(301.0 - 283.5) × 2,000 = +35,000 TWD`
- **Spot Fee (est., 2 sides):** `~1,029 TWD`
- **Securities Tax (`0.3%`):** `~1,806 TWD`
- **Futures Fee + Tax (2 sides):** `~103 TWD`
- **Total Cost:** `~2,938 TWD`
- **Net Profit per Lot:** `35,000 - 2,938 = +32,062 TWD`

### Break-Even Basis
- **Formula:** `Total Round-Trip Cost / Contract Size`
- **Example:** `2,938 / 2,000 = 1.47 TWD / share`.  
  If the executable gap is smaller than `1.47`, the trade **loses money after costs**.

---

## 4. Margin & Return Metrics

### Estimated Initial Margin (`保證金估`)
- **What it means:** The collateral cash required to hold the futures contract (futures do not require paying 100% upfront).
- **Modeled Formula:** `Futures Notional × 13.5%`
- **Example:** `283.5 × 2,000 × 0.135 = 76,545 TWD`

### Net Return % (`淨%`)
- **Formula:** `(Net Profit / Estimated Margin) × 100`
- **Example:** `(32,062 / 76,545) × 100 = +41.9%` (over 21 days in this simulated wide-gap sample).

### Annualized Return % (`年化%`)
- **What it means:** Scales the return to a full 365-day year so you can compare contracts with different expiry dates fairly.
- **Formula:** `Net % × (365 / DTE)`

> **Important Reality Check:** Extremely high annualized numbers in a simulator usually reflect wide synthetic spreads or real-world **constraints** such as short-selling bans (`停券`), scarce borrow inventory (`借券緊`), or upcoming ex-dividend dates.

---

## 5. Taiwan Risk & Positioning Metrics

- **Open Interest (`OI` · `未平倉`):** Total number of active futures contracts not yet closed. Higher OI usually means better liquidity.
- **Futures Volume (`期貨量`):** Number of contracts traded during the session.
- **Margin Balance & Utilization (`融資餘額 / 使用率`):** Shares bought with borrowed money by retail investors.
- **Short Balance & Utilization (`融券餘額 / 使用率`):** Shares borrowed and sold short.
- **Margin Gap (`券差 = 資 - 券`):** Difference between margin-long and margin-short balances.
- **Short Halt (`停券`):** Temporary ban on short selling (common before **shareholder meetings `股東會`** or **rights issues `現金增資`**). When flagged `停券`, reverse arbitrage **cannot** short the stock normally.
- **Duplicate Quote Warning:** Flags two distinct stocks displaying identical bid/ask quotes—a critical sanity check to catch cross-wired data feeds before placing orders.
- **Daily Loss Cap / Kill Switch:** Automatically blocks new simulated orders if realized SIM PnL falls below `-maxDailyLossCap`.

---

## 6. Strategy Backtest Metrics (`/strategy`)

- **Win Rate %:** Percentage of closed trades that ended with positive PnL.
- **Max Drawdown (`最大回撤`):** Largest peak-to-valley drop in the equity curve (measures worst losing streak).
- **Profit Factor (`獲利因子`):** `Total Gross Wins / Total Gross Losses`. Above `1.0` means profitable overall.
- **Sharpe Proxy:** Return relative to total trade volatility (higher = smoother returns).
- **Sortino Proxy:** Return relative to **downside** volatility only (ignores upward swings).
- **Parameter Sweep Grid:** Tests 5 combinations of fast MA, slow MA, and stop-loss points on the same data and ranks them by Total PnL.

---

## 7. Official & Educational References

- <a href="https://www.taifex.com.tw/" target="_blank" rel="noopener noreferrer">Taiwan Futures Exchange (TAIFEX) — Single Stock Futures</a>
- <a href="https://www.twse.com.tw/" target="_blank" rel="noopener noreferrer">Taiwan Stock Exchange (TWSE) — Rules & Transaction Costs</a>
- <a href="https://openapi.twse.com.tw/" target="_blank" rel="noopener noreferrer">TWSE OpenAPI</a> & <a href="https://openapi.taifex.com.tw/" target="_blank" rel="noopener noreferrer">TAIFEX OpenAPI</a>
- <a href="https://www.investopedia.com/terms/b/basis.asp" target="_blank" rel="noopener noreferrer">Investopedia — Futures Basis</a>
- <a href="https://www.investopedia.com/terms/c/costofcarry.asp" target="_blank" rel="noopener noreferrer">Investopedia — Cost of Carry</a>
- <a href="https://www.investopedia.com/terms/s/sharperatio.asp" target="_blank" rel="noopener noreferrer">Investopedia — Sharpe Ratio</a> & <a href="https://www.investopedia.com/terms/s/sortinoratio.asp" target="_blank" rel="noopener noreferrer">Sortino Ratio</a>
- <a href="https://www.investopedia.com/terms/m/maximum-drawdown-mdd.asp" target="_blank" rel="noopener noreferrer">Investopedia — Maximum Drawdown</a>
