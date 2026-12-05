"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronRight, Star, BellRing, ChevronDown, ChevronUp } from "lucide-react";
import type { MarketCoin } from "@/types/market";
import { fmtCompact, fmtUSD } from "@/lib/format";
import ChangeBadge from "./ChangeBadge";
import Pulse from "./Pulse";
import AIScoreBadge from "./AIScoreBadge";
import { useWatchlist } from "@/lib/useWatchlist";

export default function MarketTable({
  coins,
  loading,
  initialLimit,
}: {
  coins: MarketCoin[];
  loading: boolean;
  initialLimit?: number;
}) {
  const router = useRouter();
  const { isWatched, toggle } = useWatchlist();
  const [showAll, setShowAll] = useState(false);

  const displayedCoins =
    initialLimit && !showAll ? coins.slice(0, initialLimit) : coins;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[13.5px] border-collapse">
        <thead>
          <tr>
            {["", "Asset", "Price", "24h", "AI Score", "Market cap", "Volume (24h)", ""].map((h, i) => (
              <th
                key={h + i}
                className={`text-[11px] uppercase tracking-wide text-muted font-semibold pb-3.5 px-3.5 border-b border-line ${
                  i <= 1 ? "text-left" : "text-right"
                }`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading &&
            Array.from({ length: 8 }).map((_, i) => (
              <tr key={i}>
                <td colSpan={8} className="py-2 px-3.5 border-b border-line">
                  <div className="h-12 rounded-lg skel animate-shimmer" />
                </td>
              </tr>
            ))}

          {!loading &&
            displayedCoins.map((c) => {
              const aiScore = c.aiIntelligence?.score.overallScore ?? 50;
              const aiRating = c.aiIntelligence?.score.rating ?? "Neutral";
              const hasAnomaly = (c.aiIntelligence?.anomalies.length ?? 0) > 0;

              return (
                <tr
                  key={c.id}
                  onClick={() => router.push(`/analysis?coin=${c.id}`)}
                  className="cursor-pointer hover:bg-surface2 transition-colors group"
                >
                  <td className="py-3.5 pl-3.5 pr-0 border-b border-line text-left">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggle(c.id);
                      }}
                      className={`flex items-center justify-center w-6 h-6 rounded-md ${
                        isWatched(c.id) ? "text-amber" : "text-line hover:text-muted"
                      }`}
                      aria-label={isWatched(c.id) ? "Remove from watchlist" : "Add to watchlist"}
                    >
                      <Star size={15} fill={isWatched(c.id) ? "currentColor" : "none"} />
                    </button>
                  </td>
                  <td className="py-3.5 px-3.5 border-b border-line text-left">
                    <div className="flex items-center gap-2.5">
                      <Image src={c.image} alt="" width={26} height={26} className="rounded-full flex-shrink-0" unoptimized />
                      <div>
                        <div className="font-semibold text-[13.5px] flex items-center gap-1.5">
                          {c.name}
                          {hasAnomaly && (
                            <span title="Active AI Anomaly Alert" className="text-amber animate-pulse">
                              <BellRing size={12} />
                            </span>
                          )}
                        </div>
                        <div className="text-[11.5px] text-muted font-mono">{c.symbol.toUpperCase()}</div>
                      </div>
                      <Pulse changePct={c.price_change_percentage_24h} />
                    </div>
                  </td>
                  <td className="py-3.5 px-3.5 border-b border-line text-right font-mono whitespace-nowrap">
                    {fmtUSD(c.current_price)}
                  </td>
                  <td className="py-3.5 px-3.5 border-b border-line text-right whitespace-nowrap">
                    <ChangeBadge value={c.price_change_percentage_24h} />
                  </td>
                  <td className="py-3.5 px-3.5 border-b border-line text-right whitespace-nowrap">
                    <AIScoreBadge score={aiScore} rating={aiRating} size="sm" />
                  </td>
                  <td className="py-3.5 px-3.5 border-b border-line text-right font-mono text-muted whitespace-nowrap">
                    ${fmtCompact(c.market_cap)}
                  </td>
                  <td className="py-3.5 px-3.5 border-b border-line text-right font-mono text-muted whitespace-nowrap">
                    ${fmtCompact(c.total_volume)}
                  </td>
                  <td className="py-3.5 px-3.5 border-b border-line text-right text-muted">
                    <ChevronRight size={16} />
                  </td>
                </tr>
              );
            })}
        </tbody>
      </table>

      {!loading && initialLimit && coins.length > initialLimit && (
        <div className="mt-5 text-center border-t border-line pt-4">
          <button
            onClick={() => setShowAll(!showAll)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface2 border border-line hover:border-accent/40 text-text font-semibold text-xs transition-all shadow-sm group hover:bg-surface2/80"
          >
            <span>
              {showAll
                ? "Show Top 10 Only"
                : `View More (${coins.length - initialLimit} More Tracked Assets)`}
            </span>
            {showAll ? (
              <ChevronUp size={15} className="text-muted group-hover:text-accent transition-transform group-hover:-translate-y-0.5" />
            ) : (
              <ChevronDown size={15} className="text-muted group-hover:text-accent transition-transform group-hover:translate-y-0.5" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}

