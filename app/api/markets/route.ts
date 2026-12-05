import { NextResponse } from "next/server";
import { MarketEngine } from "@/lib/marketEngine";
import { computeCoinAIIntelligence, getMarketAIAnomalies } from "@/lib/aiIntelligence";
import type { MarketsResponse } from "@/types/market";

export const revalidate = 30;

export async function GET() {
  try {
    const rawCoins = MarketEngine.getMarkets();

    // Attach dynamic AI Intelligence to every cryptocurrency
    const coins = rawCoins.map((coin) => {
      // Get price history for TA indicator computation
      const { prices } = MarketEngine.getMarketChart(coin.id, 30);
      const closes = prices.map(([, p]) => p);
      const aiIntelligence = computeCoinAIIntelligence(coin, closes);

      return {
        ...coin,
        aiIntelligence,
        sparkline: closes.slice(-14),
      };
    });

    const aiAnomalies = getMarketAIAnomalies(coins);
    const body: MarketsResponse = { coins, aiAnomalies, updatedAt: new Date().toISOString() };

    return NextResponse.json(body, {
      headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not load market data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

