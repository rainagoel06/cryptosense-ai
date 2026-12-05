import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CryptoSense AI — Multi-asset crypto dashboard & technical analysis",
  description:
    "Track BTC, ETH, SOL, XRP, BNB, ADA, DOGE, NEAR, PEPE, SUI and 30+ top assets with real-time technical indicators, RSI, MACD, Bollinger Bands, and Support/Resistance levels.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
