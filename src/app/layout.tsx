import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  metadataBase: new URL("https://finance-cap-tw.vercel.app"),
  title: "FinanceCap — Stock–Futures Arbitrage & Simulation Suite",
  description:
    "Symmetrical bilingual quantitative interface for Taiwan stock-futures basis monitoring, arbitrage execution simulation, and strategy backtesting.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "FinanceCap",
  },
  icons: {
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f9fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0e14" },
  ],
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
