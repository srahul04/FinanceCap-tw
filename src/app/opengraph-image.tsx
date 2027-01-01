import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "FinanceCap-tw — Taiwan Stock–Futures Arbitrage & Simulation Suite";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "#0b0e14",
          color: "#e8edf5",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "14px",
              height: "14px",
              borderRadius: "9999px",
              background: "#10b981",
            }}
          />
          <span style={{ fontSize: "24px", letterSpacing: "0.08em", color: "#9aa7ba" }}>
            FINANCECAP-TW · SIM ONLY
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "64px", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.08 }}>
            Taiwan Stock–Futures Arbitrage Suite
          </div>
          <div style={{ fontSize: "28px", color: "#9aa7ba" }}>
            Executable basis engine · Market watch · Rule-based strategy backtester
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid #202838",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#66758c",
          }}
        >
          <span>:8767 Arb Terminal · :8766 Market Watch · :8768 Strategy Sim</span>
          <span style={{ color: "#4c8dff" }}>finance-cap-tw.vercel.app</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
