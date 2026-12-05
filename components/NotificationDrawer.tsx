"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Bell, X, Star, Globe, ShieldAlert, CheckCheck, ArrowRight, Activity } from "lucide-react";
import type { AppNotification, NotificationCategory } from "@/lib/notifications";

export default function NotificationDrawer({
  notifications,
  unreadCount,
  onMarkAllRead,
  onClose,
}: {
  notifications: AppNotification[];
  unreadCount: number;
  onMarkAllRead: () => void;
  onClose: () => void;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<NotificationCategory | "all">("all");
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const filtered = filter === "all" ? notifications : notifications.filter((n) => n.category === filter);

  function markAsRead(id: string) {
    setReadIds((prev) => new Set([...prev, id]));
  }

  function handleNotificationClick(item: AppNotification) {
    markAsRead(item.id);
    if (item.coinId) {
      router.push(`/analysis?coin=${item.coinId}`);
      onClose();
    }
  }

  function getCategoryIcon(cat: NotificationCategory) {
    switch (cat) {
      case "watchlist":
        return <Star size={13} className="text-amber" />;
      case "market_cap":
        return <Globe size={13} className="text-accent" />;
      case "anomaly":
        return <ShieldAlert size={13} className="text-bear" />;
    }
  }

  function getCategoryLabel(cat: NotificationCategory) {
    switch (cat) {
      case "watchlist":
        return "Watchlist ⭐";
      case "market_cap":
        return "Market Cap 🌐";
      case "anomaly":
        return "AI Anomaly ⚡";
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-surface border-l border-line h-full flex flex-col shadow-2xl animate-slideLeft overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-line flex items-center justify-between gap-3 bg-surface2/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-accent/15 text-accent flex items-center justify-center border border-accent/30">
              <Bell size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-base">Market Notifications</h3>
                {unreadCount > 0 && (
                  <span className="bg-bear text-white text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-full">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <p className="text-[11.5px] text-muted">Watchlist changes & whole market cap alerts</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {unreadCount > 0 && (
              <button
                onClick={onMarkAllRead}
                className="text-[11.5px] font-semibold text-accent hover:text-accent2 flex items-center gap-1 px-2 py-1 rounded-md hover:bg-surface2 transition-colors"
                title="Mark all as read"
              >
                <CheckCheck size={14} /> Read all
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-surface2 hover:bg-line text-muted hover:text-text flex items-center justify-center transition-colors"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 p-2 border-b border-line bg-surface overflow-x-auto no-scrollbar">
          {(["all", "watchlist", "market_cap", "anomaly"] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg border capitalize whitespace-nowrap transition-all ${
                filter === cat
                  ? "bg-accent text-white border-accent"
                  : "bg-surface2 text-muted border-line hover:text-text"
              }`}
            >
              {cat === "all" ? "All Updates" : getCategoryLabel(cat)}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2.5">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-muted text-xs bg-surface2/30 rounded-xl border border-line flex flex-col items-center gap-2">
              <Activity size={24} className="text-muted/60" />
              <span>No notifications in this category. All updates normal.</span>
            </div>
          ) : (
            filtered.map((item) => {
              const isUnread = !item.read && !readIds.has(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => handleNotificationClick(item)}
                  className={`group p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isUnread
                      ? "bg-accent/5 border-accent/30 hover:border-accent"
                      : "bg-surface2/60 border-line hover:bg-surface2 hover:border-line"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      {item.coinImage ? (
                        <Image src={item.coinImage} alt="" width={20} height={20} className="rounded-full flex-shrink-0" unoptimized />
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-surface2 flex items-center justify-center">
                          {getCategoryIcon(item.category)}
                        </div>
                      )}
                      <span className="text-[11px] font-semibold text-muted flex items-center gap-1 uppercase tracking-wider">
                        {getCategoryIcon(item.category)}
                        {item.category.replace("_", " ")}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {item.badgeText && (
                        <span className="font-mono text-[11px] font-bold text-accent bg-accent/15 px-2 py-0.5 rounded-md border border-accent/30">
                          {item.badgeText}
                        </span>
                      )}
                      {isUnread && <span className="w-2 h-2 rounded-full bg-accent animate-ping" />}
                    </div>
                  </div>

                  <h4 className="font-semibold text-[13px] group-hover:text-accent transition-colors leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-[12px] text-muted leading-relaxed mt-1">{item.message}</p>

                  <div className="mt-2.5 pt-2 border-t border-line/50 flex items-center justify-between text-[11px]">
                    <span className="text-muted">Just now</span>
                    {item.coinId && (
                      <span className="text-accent font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                        Analyze asset <ArrowRight size={11} />
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
