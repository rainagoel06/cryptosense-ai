"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Gauge as GaugeIcon, Star, TrendingUp, TrendingDown, Minus, ShieldAlert, Layers, Activity } from "lucide-react";
import { COIN_BY_ID } from "@/lib/coins";
import { fmtUSD } from "@/lib/format";
import type { ChartResponse, MarketCoin } from "@/types/market";
import AppTopBar from "./AppTopBar";
import CoinChips from "./CoinChips";
import PriceChart from "./PriceChart";
import RSIChart from "./RSIChart";
import MACDChart from "./MACDChart";
import ChangeBadge from "./ChangeBadge";
import EmptyState from "./EmptyState";
import Gauge from "./Gauge";
import { useWatchlist } from "@/lib/useWatchlist";
import AIIntelligencePanel from "./AIIntelligencePanel";

const RANGES = [
  { label: "7D", days: 7 },
  { label: "30D", days: 30 },
  { label: "90D", days: 90 },
  { label: "1Y", days: 365 },
];

const TABS = ["AI Intelligence", "Overview", "Technical Analysis", "Support & Resistance"] as const;
type Tab = (typeof TABS)[number];

export default function AnalysisClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCoin = searchParams.get("coin");
  const [coinId, setCoinId] = useState(initialCoin && COIN_BY_ID[initialCoin] ? initialCoin : "bitcoin");
  const [days, setDays] = useState(90);
  const [tab, setTab] = useState<Tab>("AI Intelligence");
  const [chart, setChart] = useState<ChartResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [snapshot, setSnapshot] = useState<MarketCoin | null>(null);
  const cache = useRef<Map<string, ChartResponse>>(new Map());
  const { isWatched, toggle } = useWatchlist();

  const coin = COIN_BY_ID[coinId];

  function selectCoin(id: string) {
    setCoinId(id);
    router.replace(`/analysis?coin=${id}`, { scroll: false });
  }

  useEffect(() => {
    let cancelled = false;
    const key = `${coinId}:${days}`;

    async function run() {
      setLoading(true);
      setError(null);
      const hit = cache.current.get(key);
      if (hit) {
        setChart(hit);
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/chart?coinId=${coinId}&days=${days}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
        cache.current.set(key, json);
        if (!cancelled) setChart(json);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not load price history");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [coinId, days]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/markets")
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled) {
          const found = (json.coins as MarketCoin[])?.find((c) => c.id === coinId);
          setSnapshot(found ?? null);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [coinId]);

  const points = chart?.points ?? [];
  const chartData = points.map((p) => ({
    ...p,
    date: new Date(p.t).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
  }));
  const lastRSI = [...points].reverse().find((p) => p.rsi !== null)?.rsi ?? null;

  const outlook = chart?.outlook;
  const consensus = chart?.consensus;
  const techScore = consensus?.score ?? 50;
  
  const techRating = consensus?.rating ?? "Neutral";
  const techColor =
    techRating === "Strong Buy" || techRating === "Buy"
      ? "#3ED9A0"
      : techRating === "Strong Sell" || techRating === "Sell"
      ? "#FF6B6B"
      : "#7C8898";
      
  const riskColor = chart?.riskLabel === "Low" ? "#3ED9A0" : chart?.riskLabel === "Medium" ? "#F2B84B" : "#FF6B6B";

  return (
    <div>
      <AppTopBar title={coin ? `${coin.name} (${coin.symbol})` : "Analysis"} subtitle="Deep technical & AI intelligence powered by local market engine" />

      <div className="grid gap-4.5">
        <CoinChips value={coinId} onChange={selectCoin} />

        <div className="panel">
          <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
            <div>
              {snapshot && (
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-mono text-2xl font-bold">{fmtUSD(snapshot.current_price)}</span>
                  <ChangeBadge value={snapshot.price_change_percentage_24h} />
                </div>
              )}
              {snapshot && (
                <div className="flex gap-4 mt-1.5 text-[12px] text-muted flex-wrap">
                  <span>Market Cap: ${fmtCompactShort(snapshot.market_cap)}</span>
                  <span>24h Vol: ${fmtCompactShort(snapshot.total_volume)}</span>
                  {snapshot.high_24h && <span>24h High: {fmtUSD(snapshot.high_24h)}</span>}
                  {snapshot.low_24h && <span>24h Low: {fmtUSD(snapshot.low_24h)}</span>}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => toggle(coinId)}
                className={`flex items-center gap-1.5 text-[12.5px] font-semibold px-3 py-2 rounded-lg border transition-colors ${
                  isWatched(coinId) ? "bg-amber/10 border-amber text-amber" : "bg-surface2 border-line text-muted hover:text-text"
                }`}
              >
                <Star size={14} fill={isWatched(coinId) ? "currentColor" : "none"} />
                {isWatched(coinId) ? "Watching" : "Add to Watchlist"}
              </button>
              <div className="flex gap-1 bg-surface2 border border-line rounded-[9px] p-[3px]">
                {RANGES.map((r) => (
                  <button
                    key={r.days}
                    onClick={() => setDays(r.days)}
                    className={`text-xs font-semibold px-2.5 py-1.5 rounded-[6px] transition-colors ${
                      r.days === days ? "bg-accent text-white" : "text-muted hover:text-text"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && <EmptyState title="Chart unavailable" detail={error} />}
          {!error && loading && <div className="h-[240px] rounded-lg skel animate-shimmer" />}

          {!error && !loading && chart && (
            <>
              <PriceChart data={chartData} />

              <div className="flex gap-1 mt-5 border-b border-line overflow-x-auto no-scrollbar">
                {TABS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`text-[13px] font-semibold px-3.5 py-2.5 border-b-2 -mb-px transition-colors whitespace-nowrap ${
                      tab === t ? "border-accent text-text" : "border-transparent text-muted hover:text-text"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {tab === "AI Intelligence" && (
                <div className="mt-5">
                  <AIIntelligencePanel aiIntelligence={chart.aiIntelligence} coin={snapshot ?? undefined} />
                </div>
              )}

              {tab === "Overview" && (
                <div className="mt-5 flex flex-col gap-4.5">
                  <AIIntelligencePanel aiIntelligence={chart.aiIntelligence} coin={snapshot ?? undefined} />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4.5">
                    <ScoreCard label="Technical Consensus" value={techScore} sub={techRating} color={techColor} />
                    <ScoreCard label="Risk & Volatility" value={chart.riskScore} sub={`${chart.riskLabel} volatility`} color={riskColor} />
                    <ConfidenceCard outlook={outlook} />
                  </div>

                  {outlook && (
                    <div className="panel">
                      <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-3 flex items-center gap-1.5">
                        <Activity size={14} className="text-accent" /> Indicator Signal Breakdown
                      </div>
                      <div className="flex flex-col gap-2">
                        {outlook.signals.map((s) => (
                          <div key={s.name} className="flex items-center justify-between text-[13px] py-1.5 border-b border-line last:border-0">
                            <span className="text-muted font-medium">{s.name}</span>
                            <span className={`font-mono font-semibold flex items-center gap-1.5 tag-${s.tone === "muted" ? "muted" : s.tone === "bull" ? "bull" : "bear"} px-2.5 py-1 rounded-full`}>
                              {s.tone === "bull" ? <TrendingUp size={12} /> : s.tone === "bear" ? <TrendingDown size={12} /> : <Minus size={12} />}
                              {s.reading}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}


              {tab === "Technical Analysis" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5 mt-5">
                  <RSIChart data={chartData} lastRSI={lastRSI} />
                  <MACDChart data={chartData} />
                </div>
              )}

              {tab === "Support & Resistance" && (
                <div className="mt-5">
                  <div className="panel">
                    <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-3 flex items-center gap-1.5">
                      <Layers size={14} className="text-amber" /> Key Pivot Points (Support & Resistance)
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Resistance */}
                      <div className="bg-surface2 p-3.5 rounded-xl border border-line">
                        <div className="text-xs font-semibold text-bear uppercase mb-2">Resistance Levels</div>
                        <div className="flex flex-col gap-2 font-mono text-sm">
                          <div className="flex justify-between border-b border-line/60 pb-1.5">
                            <span className="text-muted text-xs">R3 (Strong Resistance)</span>
                            <span className="font-semibold text-bear">{fmtUSD(chart.levels.r3)}</span>
                          </div>
                          <div className="flex justify-between border-b border-line/60 pb-1.5">
                            <span className="text-muted text-xs">R2 (Resistance)</span>
                            <span className="font-semibold text-bear">{fmtUSD(chart.levels.r2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted text-xs">R1 (Pivot Resistance)</span>
                            <span className="font-semibold text-bear">{fmtUSD(chart.levels.r1)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Support */}
                      <div className="bg-surface2 p-3.5 rounded-xl border border-line">
                        <div className="text-xs font-semibold text-bull uppercase mb-2">Support Levels</div>
                        <div className="flex flex-col gap-2 font-mono text-sm">
                          <div className="flex justify-between border-b border-line/60 pb-1.5">
                            <span className="text-muted text-xs">S1 (Pivot Support)</span>
                            <span className="font-semibold text-bull">{fmtUSD(chart.levels.s1)}</span>
                          </div>
                          <div className="flex justify-between border-b border-line/60 pb-1.5">
                            <span className="text-muted text-xs">S2 (Support)</span>
                            <span className="font-semibold text-bull">{fmtUSD(chart.levels.s2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted text-xs">S3 (Strong Support)</span>
                            <span className="font-semibold text-bull">{fmtUSD(chart.levels.s3)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs text-muted">
                      <span>Central Pivot Level</span>
                      <span className="font-mono font-semibold text-text">{fmtUSD(chart.levels.pivot)}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-1.5 mt-5 pt-4 border-t border-line text-[11.5px] text-muted leading-relaxed">
                <GaugeIcon size={13} className="flex-shrink-0 text-accent" />
                Technical Score, Support/Resistance levels, RSI, MACD, SMA(20/50), and Bollinger Bands are computed
                locally with 0ms latency. All analysis is objective and educational — not financial advice.
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function fmtCompactShort(n: number) {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(n);
}

function ScoreCard({ label, value, sub, color }: { label: string; value: number; sub: string; color: string }) {
  return (
    <div className="panel flex items-center justify-between">
      <div>
        <div className="text-[12px] text-muted font-medium">{label}</div>
        <div className="font-display text-2xl font-bold mt-1" style={{ color }}>
          {value}
          <span className="text-muted text-sm font-normal">/100</span>
        </div>
        <div className="text-[12px] mt-0.5 font-semibold" style={{ color }}>
          {sub}
        </div>
      </div>
      <Gauge value={value} color={color} size={70} />
    </div>
  );
}

function ConfidenceCard({ outlook }: { outlook: ChartResponse["outlook"] | undefined }) {
  if (!outlook) return <div className="panel" />;
  const color = outlook.tone === "bull" ? "#3ED9A0" : outlook.tone === "bear" ? "#FF6B6B" : "#7C8898";
  return (
    <div className="panel">
      <div className="text-[12px] text-muted font-medium">Momentum Outlook</div>
      <div className="font-display text-2xl font-bold mt-1" style={{ color }}>
        {outlook.label}
      </div>
      <div className="text-[12px] text-muted mt-0.5">{outlook.confidence}% indicator agreement</div>
      <div className="w-full h-1.5 bg-surface2 rounded-full mt-2.5 overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${outlook.confidence}%`, background: color }} />
      </div>
    </div>
  );
}
