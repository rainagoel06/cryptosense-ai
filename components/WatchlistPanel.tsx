"use client";

import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import type { MarketCoin } from "@/types/market";
import { fmtUSD } from "@/lib/format";
import { useWatchlist } from "@/lib/useWatchlist";
import ChangeBadge from "./ChangeBadge";

export default function WatchlistPanel({ coins }: { coins: MarketCoin[] }) {
  const { ids } = useWatchlist();
  const watched = coins.filter((c) => ids.includes(c.id));

  return (
    <div className="panel">
      <div className="flex items-center justify-between mb-4.5">
        <div>
          <div className="font-display text-base font-semibold">Watchlist</div>
          <div className="text-[12px] text-muted mt-0.5">Manage your favorite cryptocurrencies</div>
        </div>
        <Link href="/watchlist" className="text-[12px] font-semibold text-accent hover:text-accent2">
          View full watchlist
        </Link>
      </div>

      {watched.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center text-muted">
          <Star size={20} strokeWidth={1.5} />
          <div className="text-[12.5px]">
            Tap the star next to any coin in the table to add it here.
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          {watched.slice(0, 6).map((c) => (
            <Link
              key={c.id}
              href={`/analysis?coin=${c.id}`}
              className="flex items-center justify-between py-2 px-2.5 rounded-lg hover:bg-surface2 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <Image src={c.image} alt="" width={22} height={22} className="rounded-full" unoptimized />
                <div>
                  <div className="text-[13px] font-semibold leading-none">{c.name}</div>
                  <div className="text-[11px] text-muted font-mono mt-0.5">{c.symbol.toUpperCase()}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-[13px]">{fmtUSD(c.current_price)}</div>
                <ChangeBadge value={c.price_change_percentage_24h} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
