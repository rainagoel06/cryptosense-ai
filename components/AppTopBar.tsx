"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Search, Bell, Menu, X, ArrowRight } from "lucide-react";
import Sidebar from "./Sidebar";
import NotificationDrawer from "./NotificationDrawer";
import AIScoreBadge from "./AIScoreBadge";
import { useWatchlist } from "@/lib/useWatchlist";
import { generateNotifications, type AppNotification } from "@/lib/notifications";
import type { GlobalStats, MarketCoin } from "@/types/market";
import { fmtUSD, fmtPct } from "@/lib/format";

export default function AppTopBar({
  title,
  subtitle,
  initialQuery = "",
  onQueryChange,
}: {
  title: string;
  subtitle?: string;
  initialQuery?: string;
  onQueryChange?: (q: string) => void;
}) {
  const router = useRouter();
  const { ids: watchlistIds } = useWatchlist();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState(initialQuery);
  const [isSearching, setIsSearching] = useState(false);
  const [coins, setCoins] = useState<MarketCoin[]>([]);
  const [global, setGlobal] = useState<GlobalStats | null>(null);

  // Notifications State
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  const searchRef = useRef<HTMLDivElement>(null);

  // Fetch Market Data & Global Stats for Search & Notifications
  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        const [marketsRes, globalRes] = await Promise.all([
          fetch("/api/markets"),
          fetch("/api/global"),
        ]);
        if (marketsRes.ok && !cancelled) {
          const mJson = await marketsRes.json();
          setCoins(mJson.coins || []);

          let gData: GlobalStats | null = null;
          if (globalRes.ok) {
            gData = await globalRes.json();
            setGlobal(gData);
          }

          // Generate dynamic real-time notifications for watchlist & whole market cap shifts
          const generated = generateNotifications(mJson.coins || [], gData, watchlistIds);
          setNotifications(generated);
        }
      } catch {
        // Silently handle offline fallback
      }
    }

    loadData();
    const interval = setInterval(loadData, 30_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [watchlistIds]);

  // Close search dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearching(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchChange = (val: string) => {
    setQuery(val);
    setIsSearching(val.trim().length > 0);
    if (onQueryChange) {
      onQueryChange(val);
    }
  };

  const selectSearchCoin = (coinId: string) => {
    setIsSearching(false);
    setQuery("");
    if (onQueryChange) onQueryChange("");
    router.push(`/analysis?coin=${coinId}`);
  };

  const matchingCoins = coins.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.symbol.toLowerCase().includes(query.toLowerCase()) ||
      c.category.toLowerCase().includes(query.toLowerCase())
  );

  const unreadCount = notifications.filter((n) => !n.read && !readIds.has(n.id)).length;

  const markAllRead = () => {
    setReadIds(new Set(notifications.map((n) => n.id)));
  };

  return (
    <>
      <div className="flex items-center justify-between gap-4 flex-wrap mb-7 md:mb-8 relative">
        <div className="flex items-center gap-3">
          <button
            className="md:hidden text-muted hover:text-text p-1 rounded-lg bg-surface2 border border-line"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            <Menu size={20} />
          </button>
          <div>
            <h1 className="font-display text-xl font-semibold leading-tight">{title}</h1>
            {subtitle && <p className="text-[12.5px] text-muted mt-0.5">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Functional Search Bar */}
          <div ref={searchRef} className="relative">
            <div className="flex items-center gap-2 bg-surface2 border border-line focus-within:border-accent/60 rounded-[9px] px-3 py-2 min-w-[220px] sm:min-w-[280px] transition-colors">
              <Search size={15} className="text-muted flex-shrink-0" />
              <input
                value={query}
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={() => {
                  if (query.trim().length > 0) setIsSearching(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && matchingCoins.length > 0 && matchingCoins[0]) {
                    selectSearchCoin(matchingCoins[0].id);
                  }
                }}
                placeholder="Search cryptocurrencies…"
                className="bg-transparent outline-none text-[13.5px] w-full placeholder:text-muted"
              />
              {query && (
                <button
                  onClick={() => handleSearchChange("")}
                  className="text-muted hover:text-text p-0.5"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Instant Search Results Dropdown Overlay */}
            {isSearching && (
              <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-surface border border-accent/30 rounded-2xl shadow-2xl z-50 overflow-hidden max-h-96 overflow-y-auto animate-fadeIn">
                <div className="p-2.5 text-[11px] font-semibold text-muted uppercase tracking-wider bg-surface2/60 border-b border-line flex items-center justify-between">
                  <span>Matching Assets ({matchingCoins.length})</span>
                  <span className="text-[10px] text-accent">Press Enter to select</span>
                </div>

                {matchingCoins.length === 0 ? (
                  <div className="p-4 text-center text-xs text-muted">
                    No cryptocurrency found matching &quot;{query}&quot;
                  </div>
                ) : (
                  <div className="flex flex-col p-1">
                    {matchingCoins.slice(0, 8).map((c) => {
                      const aiScore = c.aiIntelligence?.score.overallScore ?? 50;
                      const aiRating = c.aiIntelligence?.score.rating ?? "Neutral";

                      return (
                        <div
                          key={c.id}
                          onClick={() => selectSearchCoin(c.id)}
                          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface2 cursor-pointer transition-colors group"
                        >
                          <div className="flex items-center gap-2.5">
                            {c.image && (
                              <Image src={c.image} alt="" width={24} height={24} className="rounded-full flex-shrink-0" unoptimized />
                            )}
                            <div>
                              <div className="text-[13px] font-semibold group-hover:text-accent transition-colors flex items-center gap-1.5">
                                {c.name}
                                <span className="text-[10px] font-mono text-muted uppercase">({c.symbol})</span>
                              </div>
                              <div className="text-[11px] text-muted">{c.category}</div>
                            </div>
                          </div>

                          <div className="text-right flex items-center gap-3">
                            <div>
                              <div className="font-mono text-xs font-bold">{fmtUSD(c.current_price)}</div>
                              <div className={c.price_change_percentage_24h && c.price_change_percentage_24h >= 0 ? "text-bull text-[11px] font-mono" : "text-bear text-[11px] font-mono"}>
                                {fmtPct(c.price_change_percentage_24h)}
                              </div>
                            </div>
                            <AIScoreBadge score={aiScore} rating={aiRating} size="sm" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Working Notification Bell with Unread Badge & Popover Drawer */}
          <button
            onClick={() => setNotifOpen(true)}
            className="relative w-9 h-9 rounded-full bg-surface2 border border-line flex items-center justify-center text-muted hover:text-text hover:border-accent/40 transition-colors"
            aria-label="Open Notifications"
          >
            <Bell size={16} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-bear text-white text-[10px] font-mono font-bold flex items-center justify-center border-2 border-surface animate-bounce">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Notifications Drawer */}
      {notifOpen && (
        <NotificationDrawer
          notifications={notifications}
          unreadCount={unreadCount}
          onMarkAllRead={markAllRead}
          onClose={() => setNotifOpen(false)}
        />
      )}

      {/* Mobile Nav Sidebar Overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-60 h-full">
            <Sidebar className="!flex" />
          </div>
        </div>
      )}
    </>
  );
}

