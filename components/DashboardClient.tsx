"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GlobalStats, MarketCoin, CoinCategory, AIAnomalyAlert } from "@/types/market";
import { fmtCompact, fmtPct } from "@/lib/format";
import AppTopBar from "./AppTopBar";
import StatCard from "./StatCard";
import Gauge from "./Gauge";
import AISignalBanner from "./AISignalBanner";
import AIAnomalyAlertsFeed from "./AIAnomalyAlertsFeed";
import MarketTable from "./MarketTable";
import WatchlistPanel from "./WatchlistPanel";
import EmptyState from "./EmptyState";
import { COIN_CATEGORIES } from "@/lib/coins";

const POLL_MS = 30_000;

export default function DashboardClient() {
  const [coins, setCoins] = useState<MarketCoin[] | null>(null);
  const [anomalies, setAnomalies] = useState<AIAnomalyAlert[]>([]);
  const [global, setGlobal] = useState<GlobalStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CoinCategory | "All">("All");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const [marketsRes, globalRes] = await Promise.all([
        fetch("/api/markets"),
        fetch("/api/global"),
      ]);
      const marketsJson = await marketsRes.json();
      if (!marketsRes.ok) throw new Error(marketsJson.error || `Request failed (${marketsRes.status})`);
      setCoins(marketsJson.coins);
      if (marketsJson.aiAnomalies) {
        setAnomalies(marketsJson.aiAnomalies);
      }
      setUpdatedAt(new Date(marketsJson.updatedAt));

      if (globalRes.ok) {
        setGlobal(await globalRes.json());
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not reach local market data engine");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    timer.current = setInterval(load, POLL_MS);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [load]);

  const filtered = (coins ?? []).filter((c) => {
    const matchesCategory = selectedCategory === "All" || c.category === selectedCategory;
    const matchesQuery =
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.symbol.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  const changes = (coins ?? []).map((c) => c.price_change_percentage_24h ?? 0);
  const positive = changes.filter((c) => c > 0).length;
  const breadthPct = changes.length ? Math.round((positive / changes.length) * 100) : 0;
  const breadthLabel = breadthPct > 55 ? "Positive" : breadthPct < 45 ? "Negative" : "Mixed";
  const breadthColor = breadthPct > 55 ? "#3ED9A0" : breadthPct < 45 ? "#FF6B6B" : "#7C8898";

  return (
    <div>
      <AppTopBar title="Dashboard" subtitle="Overview of the cryptocurrency market" initialQuery={query} onQueryChange={setQuery} />

      {error ? (
        <div className="panel">
          <EmptyState title="Signal lost" detail={error} onRetry={load} />
        </div>
      ) : (
        <div className="flex flex-col gap-7 md:gap-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
            <StatCard
              label="Total Market Cap"
              value={global ? `$${fmtCompact(global.totalMarketCapUsd)}` : "—"}
              change={global?.marketCapChangePct24h ?? undefined}
            />
            <StatCard label="24h Volume (tracked)" value={coins ? `$${fmtCompact(coins.reduce((s, c) => s + c.total_volume, 0))}` : "—"} />
            <StatCard
              label="BTC Dominance"
              value={global?.btcDominance ? `${global.btcDominance.toFixed(2)}%` : "—"}
              right={global?.btcDominance ? <Gauge value={global.btcDominance} color="#F2B84B" size={64} /> : undefined}
            />
            <StatCard
              label="Market Breadth"
              value={breadthLabel}
              right={coins?.length ? <Gauge value={breadthPct} color={breadthColor} size={64} /> : undefined}
            />
          </div>

          <AISignalBanner coins={coins ?? []} />

          {/* AI Anomaly Real-Time Alerts Ticker Feed */}
          {anomalies.length > 0 && <AIAnomalyAlertsFeed alerts={anomalies} />}

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_320px] gap-5 md:gap-6 items-start">
            <GainersLosersCompact coins={coins ?? []} kind="gainers" />
            <GainersLosersCompact coins={coins ?? []} kind="losers" />
            <WatchlistPanel coins={coins ?? []} />
          </div>


          <div className="panel">
            <div className="flex items-center justify-between gap-4 flex-wrap mb-5 md:mb-6">
              <div>
                <div className="eyebrow">Standalone Local Engine</div>
                <h2 className="font-display text-xl font-semibold mt-1">All Tracked Assets ({filtered.length})</h2>
              </div>

              {/* Category selector */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                <button
                  onClick={() => setSelectedCategory("All")}
                  className={`text-xs font-semibold px-3 py-1 rounded-full border transition-all ${
                    selectedCategory === "All"
                      ? "bg-accent/20 text-accent border-accent/40"
                      : "bg-surface2 text-muted border-line hover:text-text"
                  }`}
                >
                  All ({coins?.length ?? 0})
                </button>
                {COIN_CATEGORIES.map((cat) => {
                  const count = coins?.filter((c) => c.category === cat).length ?? 0;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`text-xs font-semibold px-3 py-1 rounded-full border transition-all ${
                        selectedCategory === cat
                          ? "bg-accent/20 text-accent border-accent/40"
                          : "bg-surface2 text-muted border-line hover:text-text"
                      }`}
                    >
                      {cat} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            <MarketTable coins={filtered} loading={loading} initialLimit={10} />
            {!loading && filtered.length === 0 && <EmptyState title="No matches" detail="Try a different symbol, name, or sector category filter." />}
            {updatedAt && (
              <div className="flex items-center gap-1.5 text-[11.5px] text-muted mt-5">
                <span className="w-1.5 h-1.5 rounded-full bg-bull shadow-[0_0_0_3px_rgba(62,217,160,0.15)]" />
                standalone mode · zero API latency · updated {updatedAt.toLocaleTimeString()}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Small inline variant of the gainers/losers rail sized for the 3-up dashboard row.
function GainersLosersCompact({ coins, kind }: { coins: MarketCoin[]; kind: "gainers" | "losers" }) {
  const sorted = [...coins].sort(
    (a, b) => (b.price_change_percentage_24h ?? -999) - (a.price_change_percentage_24h ?? -999)
  );
  const list = kind === "gainers" ? sorted.slice(0, 5) : sorted.slice(-5).reverse();

  return (
    <div className="panel">
      <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-4.5">
        Top {kind === "gainers" ? "Gainers" : "Losers"} · 24h
      </div>
      <div className="flex flex-col gap-1">
        {list.map((c, i) => (
          <a
            key={c.id}
            href={`/analysis?coin=${c.id}`}
            className="flex items-center justify-between py-2 px-2.5 rounded-lg hover:bg-surface2 text-[13px] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <span className="text-muted text-[11.5px] w-3">{i + 1}</span>
              <span className="font-mono font-semibold">{c.symbol.toUpperCase()}</span>
              <span className="text-muted truncate max-w-[100px]">{c.name}</span>
            </div>
            <span className={c.price_change_percentage_24h && c.price_change_percentage_24h >= 0 ? "chg-up font-mono" : "chg-down font-mono"}>
              {fmtPct(c.price_change_percentage_24h)}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
