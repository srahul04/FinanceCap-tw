"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Mail, ShieldAlert } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

export default function TermsPage() {
  const router = useRouter();
  const { lang, agreementAccepted, setAgreementAccepted } = useAppStore();
  const [checked, setChecked] = useState(agreementAccepted);
  const isZh = lang === "zh";

  const sections = [
    {
      title: isZh ? "1. 平台性質與模擬交易聲明" : "1. Nature of Platform & Simulation-Only Notice",
      body: isZh
        ? "FinanceCap-tw 為台灣股票與個股期貨價差套利之教育與模擬分析平台。本系統目前僅提供模擬（SIM）環境之即時報價演算、成本拆解、歷史回測與風控示範，不構成任何證券投資顧問、期貨交易建議、招攬或保證獲利之承諾。任何透過本網頁介面建立之模擬委託單、成交紀錄與預估損益，均僅儲存於使用者本人瀏覽器本地端，不會實際傳送至台灣證券交易所（TWSE）、台灣期貨交易所（TAIFEX）或任何合作券商主機。"
        : "FinanceCap-tw is an educational and quantitative simulation platform designed for analyzing Taiwan equities and single-stock futures basis arbitrage. This web application operates strictly in Simulation (SIM) mode. All order tickets, fills, portfolio balances, and profit-and-loss calculations generated within this interface are simulated locally inside your browser for study and demonstration purposes only. Nothing displayed on this platform constitutes financial, investment, tax, or legal advice, nor a solicitation to buy or sell any security or derivative contract. No real-money orders are routed to the Taiwan Stock Exchange (TWSE), the Taiwan Futures Exchange (TAIFEX), or any licensed brokerage firm through this web interface.",
    },
    {
      title: isZh ? "2. 台灣股票與個股期貨交易風險揭露" : "2. Taiwan Equities & Single-Stock Futures Risk Disclosure",
      body: isZh
        ? "期貨交易具有高度槓桿特性，原始保證金通常僅為契約總價值之一部分（本模型以 13.5% 進行近似估算）。市場價格若發生不利波動，帳戶權益數可能迅速下降，甚至超過原始投入之保證金而產生追繳（Margin Call）或強制平倉（斷頭）風險。此外，股票期貨到期結算日（通常為每月第三個星期三）與現股股利除權息、減資或股票分割事件，皆可能導致現貨與期貨之間出現大幅度價差與流動性變化。投資人於真實市場進行交易前，應充分評估自身財務狀況與風險承受能力。"
        : "Trading single-stock futures and index futures on TAIFEX involves substantial leverage and carries a high degree of financial risk. Because initial futures margin represents only a fraction of total contract notional value (approximated at 13.5% in this model), relatively small market movements can produce disproportionately large gains or losses. In real trading, losses can exceed deposited margin capital, resulting in margin calls or forced liquidation by the brokerage firm. Arbitrage strategies that appear low-risk on paper remain exposed to execution lag, legging risk (one leg fills while the other moves), bid-ask widening during high volatility, and sudden liquidity drops near monthly contract expiration dates.",
    },
    {
      title: isZh ? "3. 融券放空、停券與借券風險" : "3. Short-Selling, Short-Halt (停券) & Borrow Risk",
      body: isZh
        ? "逆價差套利（空現股＋多期貨）於台灣市場需透過融券賣出或借券賣出（SBL）完成現股端部位。當標的股票面臨股東常會、股東臨時會、現金增資或除權息等法定期間時，可能進入「停資停券」狀態，導致無法新增空單甚至必須提前強制回補（軋空風險）。此外，借券費率與可借張數會隨市場供需劇烈波動，本模擬系統僅於特定欄位提示停券與借券緊縮狀態，實際可借額度與費用仍須以真實券商系統公告為準。"
        : "Reverse cash-and-carry arbitrage (selling spot equity short while buying futures) in Taiwan requires access to margin shorting or Securities Borrowing and Lending (SBL) inventory. Under Taiwan market regulations, stocks routinely enter mandatory short-halt periods (停券) prior to annual or extraordinary shareholder meetings, rights issues, or ex-dividend record dates. During these periods, new short positions cannot be opened and existing short positions may be subject to forced buy-ins (short-squeeze risk). Borrow fees and available share inventory fluctuate daily. Any short-halt badge shown in this simulator is illustrative and must always be verified with a licensed broker before real trading.",
    },
    {
      title: isZh ? "4. 手續費、稅負與價格滑價說明" : "4. Commissions, Transaction Taxes & Slippage",
      body: isZh
        ? "本系統之損益計算已納入台灣法定交易稅率基準（現股賣出證券交易稅 0.3%、個股期貨交易稅十萬分之二即 0.00002），並採用預估券商手續費折讓（現股法定上限單邊 0.1425% 之 6 折、期貨單邊每口 40 元）進行試算。然而真實交易尚可能產生額外之融券利息、借券費、匯撥費用與市價單滑價成本，使用者不得將模擬淨利視為真實市場之保證報酬。"
        : "Estimated net profit calculations apply standard Taiwan statutory tax baselines: 0.3% securities transaction tax on the spot sell leg (TWSE) and 0.00002 (0.002%) futures transaction tax per side (TAIFEX), alongside modeled brokerage commission assumptions (spot fee discounted from the 0.1425% statutory ceiling and flat NT$40 per futures side). Real-world trading incurs additional variable costs including SBL borrowing fees, margin financing interest, minimum ticket charges, dividend tax withholdings, and market-impact slippage. Simulated returns are strictly hypothetical.",
    },
    {
      title: isZh ? "5. 資料來源、延遲與系統安全" : "5. Market Data Sources, Privacy & Local Storage",
      body: isZh
        ? "本系統可選用台灣證券交易所（TWSE）與台灣期貨交易所（TAIFEX）公開之每日收盤開放資料作為參考基準，盤中跳動與 K 棒序列則由瀏覽器內建模擬引擎產生，並非即時五檔逐筆報價。本平台不會上傳或儲存任何真實券商密碼與電子憑證（.pfx）；若未來銜接本機 Windows 實單伴隨程式，應強制採用 Windows DPAPI 本機加密並通過 --skcom-check 五項預檢後始得啟用。"
        : "Optional reference pricing is fetched via cached server-side requests to official public end-of-day open APIs published by TWSE and TAIFEX. Intraday bid/ask movements, order-book ticks, and 1-minute candlesticks are generated client-side by the simulation engine and may contain synthetic spreads or latency. Account preferences, simulated orders, and privacy toggles are stored exclusively in your own browser localStorage. This web application never collects, transmits, or persists real brokerage passwords or digital CA certificates (.pfx). Any future live Windows companion integration requires machine-bound Windows DPAPI encryption and local verification of all five --skcom-check gates.",
    },
    {
      title: isZh ? "6. 聯絡與支援管道" : "6. Contact, Support & Dispute Disclaimer",
      body: isZh
        ? "若對本平台功能、指標公式、模擬報告或系統錯誤有任何疑問，歡迎透過官方支援信箱 support@financecap.com 聯繫管理團隊。本同意書得隨系統版本更新修訂，繼續使用本平台即視為您已詳閱並同意上述全部條款。"
        : "If you have questions regarding platform mechanics, metric definitions, simulated reports, or technical issues, please contact our support desk directly at support@financecap.com. This agreement may be updated periodically as simulation features evolve. By checking the box below and continuing, you confirm that you have read, understood, and accepted all risk disclosures and simulation terms.",
    },
  ];

  const handleContinue = () => {
    if (!checked) return;
    setAgreementAccepted(true);
    router.push("/login");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--border)" }}>
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium" style={{ color: "var(--warn)" }}>
            <ShieldAlert size={14} />
            <span>{isZh ? "台灣期貨與套利模擬風險揭露" : "Taiwan Markets Risk Disclosure & Agreement"}</span>
          </div>
          <h1 className="text-xl font-semibold tracking-tight">
            {isZh ? "使用者協議與風險揭露書" : "Terms of Use & Risk Disclosure"}
          </h1>
          <p className="text-xs" style={{ color: "var(--fg-muted)" }}>
            {isZh ? "最後更新：2027-01-02 · FinanceCap-tw 模擬平台" : "Last Updated: 2027-01-02 · FinanceCap-tw Simulation Platform"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border text-xs"
          style={{ borderColor: "var(--border-strong)" }}
        >
          <ArrowLeft size={13} />
          <span>{isZh ? "返回" : "Back"}</span>
        </button>
      </div>

      <div className="space-y-6">
        {sections.map((s) => (
          <section key={s.title} className="space-y-2 border-b pb-5" style={{ borderColor: "var(--border)" }}>
            <h2 className="text-sm font-semibold">{s.title}</h2>
            <p className="text-xs leading-relaxed" style={{ color: "var(--fg-muted)" }}>
              {s.body}
            </p>
          </section>
        ))}
      </div>

      <div
        className="border p-5 space-y-4"
        style={{ backgroundColor: "var(--surface)", borderColor: "var(--border-strong)" }}
      >
        <label className="flex items-start gap-3 text-xs cursor-pointer leading-relaxed">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="w-4 h-4 mt-0.5 accent-[#0f62fe] shrink-0"
          />
          <span>
            {isZh
              ? "我已詳細閱讀並完全了解上述風險揭露書與使用者協議，確認本平台所有交易與損益均屬模擬示範用途。"
              : "I have read and understood the Terms of Use and Taiwan Futures Risk Disclosure above, and acknowledge that all orders and balances in FinanceCap-tw are simulated."}
          </span>
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <a
            href="mailto:support@financecap.com?subject=FinanceCap%20Terms%20Inquiry"
            className="inline-flex items-center gap-1.5 text-xs hover:underline"
            style={{ color: "var(--accent)" }}
          >
            <Mail size={13} />
            <span>support@financecap.com</span>
          </a>

          <button
            type="button"
            disabled={!checked}
            onClick={handleContinue}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-medium text-white transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ backgroundColor: "var(--accent)" }}
          >
            <CheckCircle2 size={14} />
            <span>{isZh ? "同意並返回登入" : "Accept & Return to Login"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
