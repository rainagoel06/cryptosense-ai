// Thin server-side client for the CoinGecko public API.
//
// Runs only inside Next.js API routes (never in the browser), so it can
// hold an in-memory cache across requests to stay well under CoinGecko's
// free-tier rate limit even when many browser tabs are polling this app.

const BASE = "https://api.coingecko.com/api/v3";

function apiKeyParam(): string {
  const key = process.env.COINGECKO_API_KEY;
  return key ? `&x_cg_demo_api_key=${key}` : "";
}

type CacheEntry<T> = { data: T; expiresAt: number };
const cache = new Map<string, CacheEntry<unknown>>();

async function cachedFetch<T>(key: string, url: string, ttlMs: number): Promise<T> {
  const hit = cache.get(key);
  if (hit && hit.expiresAt > Date.now()) {
    return hit.data as T;
  }

  const res = await fetch(url, {
    headers: { accept: "application/json" },
    next: { revalidate: Math.max(1, Math.floor(ttlMs / 1000)) },
  });

  if (!res.ok) {
    if (hit) return hit.data as T;
    throw new Error(`CoinGecko responded ${res.status}`);
  }

  const data = (await res.json()) as T;
  cache.set(key, { data, expiresAt: Date.now() + ttlMs });
  return data;
}

export type RawMarketCoin = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  total_volume: number;
  price_change_percentage_24h: number | null;
};

export async function fetchMarkets(coinIds: string[]): Promise<RawMarketCoin[]> {
  const ids = coinIds.join(",");
  const url = `${BASE}/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc&price_change_percentage=24h${apiKeyParam()}`;
  return cachedFetch<RawMarketCoin[]>(`markets:${ids}`, url, 30_000);
}

export async function fetchMarketChart(
  coinId: string,
  days: number
): Promise<{ prices: [number, number][] }> {
  const url = `${BASE}/coins/${coinId}/market_chart?vs_currency=usd&days=${days}${apiKeyParam()}`;
  const ttl = days <= 1 ? 30_000 : 5 * 60_000;
  return cachedFetch<{ prices: [number, number][] }>(`chart:${coinId}:${days}`, url, ttl);
}

export type GlobalData = {
  total_market_cap: Record<string, number>;
  total_volume: Record<string, number>;
  market_cap_percentage: Record<string, number>;
  market_cap_change_percentage_24h_usd: number;
};

/** Real, whole-crypto-market figures (not just our tracked coin list). */
export async function fetchGlobal(): Promise<GlobalData> {
  const url = `${BASE}/global${apiKeyParam() ? `?${apiKeyParam().slice(1)}` : ""}`;
  const json = await cachedFetch<{ data: GlobalData }>("global", url, 60_000);
  return json.data;
}
