import { COINS, COIN_BY_ID, CoinMeta } from "./coins";
import type { GlobalStats, MarketCoin } from "@/types/market";

/**
 * Mulberry32 seeded pseudo-random number generator.
 * Produces deterministic, repeatable numbers in range [0, 1) for a given seed.
 */
function seededRandom(seed: number) {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function stringToSeed(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash);
}

// Generate inline SVG data URI for coin icon (crisp colored token avatar with symbol label)
function generateCoinSvg(symbol: string, color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="30" fill="${color}" stroke="#232C36" stroke-width="2"/>
    <text x="32" y="38" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="${
      symbol.length > 4 ? "14" : symbol.length > 3 ? "16" : "20"
    }" font-weight="800" fill="#FFFFFF" text-anchor="middle">${symbol}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * High-performance, zero-latency local Market Data Engine.
 * Provides realistic, deterministic, offline-reliable price data and historical OHLCV chart time-series.
 */
export class MarketEngine {
  /** Get all tracked market coins with up-to-date realistic prices & 24h stats */
  public static getMarkets(): MarketCoin[] {
    const nowHour = Math.floor(Date.now() / (1000 * 60 * 15)); // updates slightly every 15 min

    return COINS.map((c) => {
      const seed = stringToSeed(`${c.id}:${nowHour}`);
      const rand1 = seededRandom(seed);
      const rand2 = seededRandom(seed + 1);

      // Realistic 24h fluctuation within -6% to +7%
      const change24h = Number(((rand1 - 0.47) * 12).toFixed(2));
      const priceMultiplier = 1 + change24h / 100;
      const currentPrice = Number((c.basePrice * priceMultiplier).toFixed(c.basePrice < 1 ? 6 : 2));
      const marketCap = Math.round(c.marketCap * priceMultiplier);
      const volume24h = Math.round(c.volume24h * (0.85 + rand2 * 0.3));

      const high24h = Number((currentPrice * (1 + Math.abs(rand1) * 0.03)).toFixed(c.basePrice < 1 ? 6 : 2));
      const low24h = Number((currentPrice * (1 - Math.abs(rand2) * 0.03)).toFixed(c.basePrice < 1 ? 6 : 2));
      const ath = Number((c.basePrice * 1.65).toFixed(c.basePrice < 1 ? 6 : 2));

      return {
        id: c.id,
        symbol: c.symbol,
        name: c.name,
        category: c.category,
        image: generateCoinSvg(c.symbol, c.color),
        current_price: currentPrice,
        market_cap: marketCap,
        total_volume: volume24h,
        price_change_percentage_24h: change24h,
        high_24h: high24h,
        low_24h: low24h,
        ath,
      };
    });
  }

  /** Get daily closing price time-series points `[timestamp, price][]` for a given coin and range */
  public static getMarketChart(coinId: string, days: number): { prices: [number, number][] } {
    const coin = COIN_BY_ID[coinId];
    if (!coin) throw new Error(`Unknown coin "${coinId}"`);

    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const numPoints = Math.max(days, 30); // at least 30 data points for technical indicators
    const intervalMs = (days * dayMs) / numPoints;

    const baseSeed = stringToSeed(coinId);
    const prices: [number, number][] = [];

    // Historical mean-reverting random walk ending at current market price
    let currentPrice = coin.basePrice;
    const volatility = coin.category === "Memes" ? 0.055 : coin.category === "AI & Data" ? 0.045 : 0.028;

    const priceHistory: number[] = [];
    for (let i = numPoints; i >= 0; i--) {
      const stepSeed = baseSeed + i * 997;
      const r = seededRandom(stepSeed);
      const drift = 0.0003;
      const shock = (r - 0.49) * volatility;
      
      // Mean reversion pull toward basePrice
      const meanPull = (coin.basePrice - currentPrice) * 0.015;
      currentPrice = currentPrice * (1 + drift + shock) + meanPull;
      currentPrice = Math.max(currentPrice, coin.basePrice * 0.15);
      priceHistory.unshift(currentPrice);
    }

    for (let i = 0; i <= numPoints; i++) {
      const timestamp = Math.floor(now - (numPoints - i) * intervalMs);
      const rawP = priceHistory[i] ?? coin.basePrice;
      const price = Number(rawP.toFixed(coin.basePrice < 1 ? 6 : 2));
      prices.push([timestamp, price]);
    }

    return { prices };
  }

  /** Get overall global market statistics */
  public static getGlobal(): GlobalStats {
    const markets = this.getMarkets();
    const totalMarketCap = markets.reduce((acc, c) => acc + c.market_cap, 0) + 750000000000; // include full market total
    const totalVolume = markets.reduce((acc, c) => acc + c.total_volume, 0) + 25000000000;
    
    const btc = markets.find((c) => c.id === "bitcoin");
    const btcCap = btc ? btc.market_cap : 1800000000000;
    const btcDominance = Number(((btcCap / totalMarketCap) * 100).toFixed(2));

    const avgChange = markets.reduce((acc, c) => acc + (c.price_change_percentage_24h ?? 0), 0) / markets.length;

    return {
      totalMarketCapUsd: totalMarketCap,
      totalVolumeUsd: totalVolume,
      btcDominance,
      marketCapChangePct24h: Number(avgChange.toFixed(2)),
    };
  }
}
