import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  metadataBase: new URL("https://finance-cap-tw.vercel.app"),
  title: "FinanceCap — Stock–Futures Arbitrage & Simulation Suite",
  description:
    "Symmetrical bilingual quantitative interface for Taiwan stock-futures basis monitoring, arbitrage execution simulation, and strategy backtesting.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant" className="dark" suppressHydrationWarning>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
