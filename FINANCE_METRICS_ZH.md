# 金融指標與台灣期現套利指南（繁體中文）

本文件以**初學者看得懂的白話方式**，完整說明 **FinanceCap-tw** 畫面中的每一個專有名詞、台灣市場公式與實際數字範例。

- **English Version:** <a href="./FINANCE_METRICS.md" target="_blank" rel="noopener noreferrer">FINANCE_METRICS.md</a>
- **專案導覽：** <a href="./Walkthrough.md" target="_blank" rel="noopener noreferrer">Walkthrough.md</a>
- **線上網站：** <a href="https://finance-cap-tw.vercel.app/" target="_blank" rel="noopener noreferrer">finance-cap-tw.vercel.app</a>

---

## 獲利計算流程圖

```mermaid
flowchart LR
    A["可成交價差<br/>(真實買賣報價差)"] --> B["毛損益<br/>價差 × 契約股數"]
    B --> C["扣除現股手續費<br/>與 0.3% 證交稅"]
    C --> D["扣除期貨手續費<br/>與 0.002% 期交稅"]
    D --> E["淨利 / 口<br/>(實際預估盈虧)"]
    E --> F["年化報酬 %<br/>(依保證金與天數換算)"]
```

> **核心觀念：** 套利**不是預測股價漲跌**，而是同時比較**現股（股票）**與**個股期貨**的價格差，扣除所有手續費與稅金後，檢查是否仍有淨利。

---

## 1. 契約與報價基礎

### 現股報價（`Spot` · 買/賣價）
- **意義：** 在<a href="https://www.twse.com.tw/" target="_blank" rel="noopener noreferrer">台灣證券交易所（TWSE）</a>即時買賣實體股票的價格。
- **買價（Bid）：** 市場上別人願意向你**買入**的最高價（你想馬上賣出時的成交價）。
- **賣價（Ask）：** 市場上別人願意**賣給**你的最低價（你想馬上買進時的成交價）。

### 期貨報價（`Futures` · 買/賣價）
- **意義：** 在<a href="https://www.taifex.com.tw/" target="_blank" rel="noopener noreferrer">台灣期貨交易所（TAIFEX）</a>約定未來特定結算日交割該股票的合約價格。
- **契約規模（口數乘數）：**
  - **標準型股票期貨：** 每口代表 **2,000 股**（2 張股票）。
  - **小型股票期貨（`100sh`）：** 每口代表 **100 股**（常見於 `2330 台積電`、`2454 聯發科` 等高價股，降低資金門檻）。

### 剩餘天數（`DTE`）
- **意義：** 距離本期月結算日（通常為每月第三個星期三）還剩下幾天。
- **重要性：** 天數越短，保證金被占用的時間越短，換算後的**年化報酬率**越高。

---

## 2. 價差與套利指標

### 最後價差（`Last Basis` / `價差%`）
- **公式：** `期貨中間價 - 現股中間價`  
  `價差% = (最後價差 / 現股中間價) × 100`
- **範例：** 現股 `300.0`、期貨 `285.0` -> 最後價差為 `-15.0`（`-5.00%`）。

### 可成交價差（`Exec Basis`）
- **為何比最後價差更準確：** 中間價不一定成交得到。可成交價差直接使用**當下真正能成交的買賣價**：
  - **逆價差套利（`逆: 空現+多期`）：** `現股買價 - 期貨賣價`
  - **正價差套利（`正: 多現+空期`）：** `期貨買價 - 現股賣價`
- **範例（`3260 威剛` 逆價差）：**
  - `現股買價` = `301.0`、`期貨賣價` = `283.5`
  - `可成交價差` = `301.0 - 283.5 = +17.50 元 / 股`
  - `毛損益（1 口標準型 2,000 股）` = `17.50 × 2,000 = +35,000 元`

### 理論價（`F*`）與定價偏差（`F - F*`）
- **意義：** 考慮持有至結算的資金成本後，期貨理論上應該值多少錢（此簡化模型未計入除息）。
- **公式：** `F* = 現股價格 × (1 + 2.1% × 剩餘天數 / 365)`
- **判讀：**
  - `F - F* < 0`：期貨相對理論價**偏便宜**。
  - `F - F* > 0`：期貨相對理論價**偏昂貴**。

---

## 3. 台灣交易成本與稅費（官方費率）

系統會同時計算現股端與期貨端的來回成本：

| 成本項目 | 官方 / 模型費率 | 繳納對象 |
| :--- | :--- | :--- |
| **現股手續費** | 法定上限單邊 `0.1425%`（<a href="https://www.twse.com.tw/" target="_blank" rel="noopener noreferrer">TWSE</a>），模型採 `6 折` 估算 | 買賣雙方 |
| **證券交易稅** | 股票賣出金額 **`0.3%`**（<a href="https://www.twse.com.tw/" target="_blank" rel="noopener noreferrer">TWSE</a>） | 賣方 |
| **期貨手續費** | 模型估算單邊 **`40 元 / 口`** | 買賣雙方 |
| **期貨交易稅** | 契約價值 **`0.00002`**（`十萬分之二`，<a href="https://www.taifex.com.tw/" target="_blank" rel="noopener noreferrer">TAIFEX</a>） | 買賣雙方 |

### 完整範例（1 口標準型 2,000 股，`301.0 / 283.5`）
- **毛價差損益：** `(301.0 - 283.5) × 2,000 = +35,000 元`
- **現股手續費（雙邊估算）：** 約 `1,029 元`
- **證券交易稅（`0.3%`）：** 約 `1,806 元`
- **期貨手續費 + 期交稅（雙邊）：** 約 `103 元`
- **總交易成本：** 約 `2,938 元`
- **每口淨利：** `35,000 - 2,938 = +32,062 元`

### 損益兩平價差（`Break-Even Basis`）
- **公式：** `來回總成本 / 契約股數`
- **範例：** `2,938 / 2,000 = 1.47 元 / 股`。  
  代表價差至少要大於 `1.47 元`，扣完稅費後才會開始獲利。

---

## 4. 保證金與報酬率指標

### 保證金估（`Est. Margin`）
- **意義：** 操作期貨不需準備全額股款，只需繳交保證金作為擔保。
- **模型公式：** `期貨契約價值 × 13.5%`
- **範例：** `283.5 × 2,000 × 0.135 = 76,545 元`

### 淨報酬率（`淨%`）與年化報酬率（`年化%`）
- **淨% 公式：** `(每口淨利 / 保證金估) × 100`
- **年化% 公式：** `淨% × (365 / 剩餘天數)`
- **重要性：** 將不同到期日的報酬率統一換算成一年基準，方便橫向比較。

> **實務提醒：** 模擬器中出現極高的年化報酬率，通常反映示範行情的價差較寬；在真實市場中，大逆價差常伴隨**停券**、**借券困難**或**除權息**等限制。

---

## 5. 台灣市場風險與籌碼指標

- **未平倉量（`OI`）：** 市場上尚未平倉的有效合約總數，越大通常流動性越好。
- **期貨成交量：** 當日成交口數。
- **融資餘額 / 使用率：** 投資人借錢買股票的餘額與占比。
- **融券餘額 / 使用率：** 投資人借券放空股票的餘額與占比。
- **券差（`資 - 券`）：** 融資與融券張數差距。
- **停券：** 暫停融券放空（常見於**股東會**或**現金增資**前）。顯示`停券`時，一般投資人無法執行「空現+多期」逆價差套利。
- **重複報價警告：** 偵測不同股票是否出現完全相同的買賣價，避免因券商報價串錯而誤下單。
- **每日虧損熔斷與緊急停止（`Kill Switch`）：** 當模擬虧損超過上限時，系統自動阻擋所有新委託。

---

## 6. 策略回測指標（`/strategy`）

- **勝率（`Win Rate %`）：** 獲利交易筆數占總交易筆數的百分比。
- **最大回撤（`Max Drawdown`）：** 權益曲線從最高點跌到最低點的最大虧損幅度。
- **獲利因子（`Profit Factor`）：** `總獲利金額 / 總虧損金額`，大於 `1.0` 代表整體賺錢。
- **夏普比率代理值（`Sharpe Proxy`）：** 每承擔一單位總波動能換到的報酬（越高越穩定）。
- **索提諾比率代理值（`Sortino Proxy`）：** 僅考量**下跌波動**的風險調整報酬。
- **參數掃描網格（`Parameter Sweep`）：** 自動測試 5 組不同的均線週期與停損點數，並依總損益排序。

---

## 7. 官方與學習參考資料

- <a href="https://www.taifex.com.tw/" target="_blank" rel="noopener noreferrer">台灣期貨交易所（TAIFEX）— 股票期貨契約規格</a>
- <a href="https://www.twse.com.tw/" target="_blank" rel="noopener noreferrer">台灣證券交易所（TWSE）— 交易制度與稅費</a>
- <a href="https://openapi.twse.com.tw/" target="_blank" rel="noopener noreferrer">TWSE 開放資料 OpenAPI</a> ｜ <a href="https://openapi.taifex.com.tw/" target="_blank" rel="noopener noreferrer">TAIFEX 開放資料 OpenAPI</a>
- <a href="https://www.investopedia.com/terms/b/basis.asp" target="_blank" rel="noopener noreferrer">Investopedia — Futures Basis（期貨基差）</a>
- <a href="https://www.investopedia.com/terms/c/costofcarry.asp" target="_blank" rel="noopener noreferrer">Investopedia — Cost of Carry（持有成本模型）</a>
- <a href="https://www.investopedia.com/terms/s/sharperatio.asp" target="_blank" rel="noopener noreferrer">Investopedia — Sharpe Ratio</a> ｜ <a href="https://www.investopedia.com/terms/s/sortinoratio.asp" target="_blank" rel="noopener noreferrer">Sortino Ratio</a>
- <a href="https://www.investopedia.com/terms/m/maximum-drawdown-mdd.asp" target="_blank" rel="noopener noreferrer">Investopedia — Maximum Drawdown</a>
