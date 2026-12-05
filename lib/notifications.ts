import type { GlobalStats, MarketCoin } from "@/types/market";
import { fmtCompact, fmtUSD, fmtPct } from "./format";

export type NotificationCategory = "watchlist" | "market_cap" | "anomaly";

export type AppNotification = {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  coinId?: string;
  coinSymbol?: string;
  coinImage?: string;
  badgeText?: string;
  timestamp: string;
  read: boolean;
  priority: "high" | "medium" | "info";
};

/**
 * Generates dynamic real-time notifications for:
 * 1. All changes happening in watchlisted cryptocurrencies
 * 2. Dramatic changes in whole market cap and BTC dominance
 * 3. AI anomaly detection alerts
 */
export function generateNotifications(
  coins: MarketCoin[],
  global: GlobalStats | null,
  watchlistIds: string[]
): AppNotification[] {
  const list: AppNotification[] = [];
  const nowISO = new Date().toISOString();

  // 1. WATCHLIST CRYPTOCURRENCY NOTIFICATIONS
  const watchedCoins = coins.filter((c) => watchlistIds.includes(c.id));

  for (const coin of watchedCoins) {
    const change = coin.price_change_percentage_24h ?? 0;
    const symbol = coin.symbol.toUpperCase();
    const aiScore = coin.aiIntelligence?.score.overallScore ?? 50;
    const aiRating = coin.aiIntelligence?.score.rating ?? "Neutral";

    // Watchlist price movement notification
    const isBull = change >= 0;
    const priority = Math.abs(change) >= 5.0 ? "high" : "medium";

    list.push({
      id: `wl-price-${coin.id}`,
      category: "watchlist",
      title: `Watchlist Update · ${coin.name} (${symbol})`,
      message: `${coin.name} price shifted ${change >= 0 ? "+" : ""}${change.toFixed(2)}% in 24h to ${fmtUSD(coin.current_price)}. AI Score: ${aiScore}/100 (${aiRating}).`,
      coinId: coin.id,
      coinSymbol: symbol,
      coinImage: coin.image,
      badgeText: `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`,
      timestamp: nowISO,
      read: false,
      priority,
    });

    // Watchlist AI anomaly notification if active
    const activeAnomalies = coin.aiIntelligence?.anomalies ?? [];
    if (activeAnomalies.length > 0) {
      const topAlert = activeAnomalies[0];
      if (topAlert) {
        list.push({
          id: `wl-anomaly-${coin.id}`,
          category: "watchlist",
          title: `Watchlist Anomaly · ${coin.name} (${symbol})`,
          message: `AI Anomaly detected: ${topAlert.title} (${topAlert.valueText}). ${topAlert.description}`,
          coinId: coin.id,
          coinSymbol: symbol,
          coinImage: coin.image,
          badgeText: topAlert.severity.toUpperCase(),
          timestamp: nowISO,
          read: false,
          priority: topAlert.severity === "critical" || topAlert.severity === "high" ? "high" : "medium",
        });
      }
    }
  }

  // 2. WHOLE MARKET CAP DRAMATIC CHANGE NOTIFICATIONS
  if (global) {
    const marketCapChange = global.marketCapChangePct24h ?? 0;
    const totalCapStr = global.totalMarketCapUsd ? `$${fmtCompact(global.totalMarketCapUsd)}` : "$2.57T";
    const totalVolStr = global.totalVolumeUsd ? `$${fmtCompact(global.totalVolumeUsd)}` : "$68.5B";
    const btcDom = global.btcDominance ? `${global.btcDominance.toFixed(2)}%` : "56.4%";

    // Dramatic Whole Market Cap Movement Notification
    const isDramatic = Math.abs(marketCapChange) >= 1.0;
    list.push({
      id: `market-cap-change-${Math.floor(Date.now() / 60000)}`,
      category: "market_cap",
      title: `Dramatic Market Cap Shift · Whole Crypto Market`,
      message: `Total Cryptocurrency Market Cap moved ${marketCapChange >= 0 ? "+" : ""}${marketCapChange.toFixed(2)}% in 24h, currently at ${totalCapStr} with 24h total volume of ${totalVolStr}.`,
      badgeText: `${marketCapChange >= 0 ? "+" : ""}${marketCapChange.toFixed(2)}% Cap`,
      timestamp: nowISO,
      read: false,
      priority: isDramatic ? "high" : "medium",
    });

    // Market Dominance & Volume Notification
    list.push({
      id: `market-dom-${Math.floor(Date.now() / 60000)}`,
      category: "market_cap",
      title: `Market Structure Alert · BTC Dominance & Volume`,
      message: `Bitcoin Market Dominance stands at ${btcDom} with total crypto volume at ${totalVolStr}. Market breadth remains active across top sector categories.`,
      badgeText: `BTC ${btcDom}`,
      timestamp: nowISO,
      read: false,
      priority: "info",
    });
  }

  // 3. GLOBAL AI ANOMALY NOTIFICATIONS
  for (const coin of coins) {
    if (watchlistIds.includes(coin.id)) continue; // Already covered under watchlist
    const anomalies = coin.aiIntelligence?.anomalies ?? [];
    const criticalAlert = anomalies.find((a) => a.severity === "critical" || a.severity === "high");

    if (criticalAlert) {
      list.push({
        id: `global-anomaly-${coin.id}`,
        category: "anomaly",
        title: `AI Anomaly Alert · ${coin.name} (${coin.symbol.toUpperCase()})`,
        message: `${criticalAlert.title}: ${criticalAlert.description}`,
        coinId: coin.id,
        coinSymbol: coin.symbol.toUpperCase(),
        coinImage: coin.image,
        badgeText: criticalAlert.valueText,
        timestamp: nowISO,
        read: false,
        priority: criticalAlert.severity === "critical" ? "high" : "medium",
      });
    }
  }

  // Sort high priority first
  const priorityRank = { high: 3, medium: 2, info: 1 };
  list.sort((a, b) => priorityRank[b.priority] - priorityRank[a.priority]);

  return list;
}
