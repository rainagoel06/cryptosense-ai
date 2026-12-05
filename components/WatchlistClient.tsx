"use client";

import { useEffect, useState } from "react";
import type { MarketCoin } from "@/types/market";
import AppTopBar from "./AppTopBar";
import MarketTable from "./MarketTable";
import EmptyState from "./EmptyState";
import { useWatchlist } from "@/lib/useWatchlist";
import { Star } from "lucide-react";

export default function WatchlistClient() {
  const { ids } = useWatchlist();
  const [coins, setCoins] = useState<MarketCoin[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/markets")
      .then((r) => r.json())
      .then((json) => {
        if (json.error) throw new Error(json.error);
        setCoins(json.coins);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Could not reach the market feed"))
      .finally(() => setLoading(false));
  }, []);

  const watched = (coins ?? []).filter((c) => ids.includes(c.id));

  return (
    <div>
      <AppTopBar title="Watchlist" subtitle="Cryptocurrencies you're keeping an eye on" />
      <div className="panel">
        {error && <EmptyState title="Signal lost" detail={error} />}
        {!error && !loading && watched.length === 0 && (
          <EmptyState title="Your watchlist is empty" detail="Star a coin from the dashboard or an analysis page to add it here." />
        )}
        {!error && (loading || watched.length > 0) && <MarketTable coins={watched} loading={loading} />}
      </div>
      {!loading && (
        <p className="flex items-center gap-1.5 text-[11.5px] text-muted mt-3.5">
          <Star size={12} /> Saved in this browser only — there&apos;s no account system in this build, so it
          won&apos;t follow you to another device.
        </p>
      )}
    </div>
  );
}
