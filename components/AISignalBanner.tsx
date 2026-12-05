import Link from "next/link";
import { Bot } from "lucide-react";
import type { MarketCoin } from "@/types/market";

export default function AISignalBanner({ coins }: { coins: MarketCoin[] }) {
  const changes = coins.map((c) => c.price_change_percentage_24h ?? 0);
  const avg = changes.length ? changes.reduce((a, b) => a + b, 0) / changes.length : 0;
  const positive = changes.filter((c) => c > 0).length;
  const breadthPct = changes.length ? Math.round((positive / changes.length) * 100) : 50;

  const label = avg > 0.5 ? "Bullish" : avg < -0.5 ? "Bearish" : "Mixed";
  const tone = label === "Bullish" ? "bull" : label === "Bearish" ? "bear" : "muted";
  const toneColor = tone === "bull" ? "#3ED9A0" : tone === "bear" ? "#FF6B6B" : "#7C8898";

  return (
    <div className="panel flex items-center gap-6 flex-wrap" style={{ background: `linear-gradient(120deg, ${toneColor}14, transparent 60%)` }}>
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${toneColor}22`, color: toneColor }}
      >
        <Bot size={26} />
      </div>
      <div className="flex-1 min-w-[200px]">
        <div className="text-[12px] text-muted font-medium">Tracked-market signal</div>
        <div className="font-display text-2xl font-bold mt-1" style={{ color: toneColor }}>
          {label}
        </div>
        <p className="text-[12.5px] text-muted mt-2 max-w-xl leading-relaxed">
          {breadthPct}% of the {changes.length} coins tracked here are up over the last 24h, averaging{" "}
          {avg >= 0 ? "+" : ""}
          {avg.toFixed(2)}% — this reflects the assets on this dashboard, not the entire crypto market.
        </p>
      </div>
      <Link
        href="/analysis"
        className="text-[13px] font-semibold px-4.5 py-2.5 rounded-lg bg-accent text-white hover:bg-accent2 transition-colors flex-shrink-0"
      >
        View details
      </Link>
    </div>
  );
}
