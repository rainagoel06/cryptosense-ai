import { NextRequest, NextResponse } from "next/server";
import { COIN_BY_ID } from "@/lib/coins";
import { MarketEngine } from "@/lib/marketEngine";
import { computeCoinAIIntelligence } from "@/lib/aiIntelligence";
import {
  computeBollingerBands,
  computeMACD,
  computeMomentumOutlook,
  computeRSI,
  computeRiskScore,
  computeSMA,
  computeSupportResistance,
  computeTechnicalConsensus,
} from "@/lib/indicators";
import type { ChartResponse } from "@/types/market";

const ALLOWED_DAYS = new Set([7, 30, 90, 365]);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const coinId = searchParams.get("coinId") ?? "";
  const days = Number(searchParams.get("days") ?? "90");

  if (!COIN_BY_ID[coinId]) {
    return NextResponse.json({ error: `Unknown coin "${coinId}"` }, { status: 400 });
  }
  if (!ALLOWED_DAYS.has(days)) {
    return NextResponse.json({ error: "days must be one of 7, 30, 90, 365" }, { status: 400 });
  }

  try {
    const { prices } = MarketEngine.getMarketChart(coinId, days);
    const closes = prices.map(([, p]) => p);

    const rsi = computeRSI(closes, 14);
    const { macdLine, signalLine, histogram } = computeMACD(closes, 12, 26, 9);
    const sma20 = computeSMA(closes, 20);
    const sma50 = computeSMA(closes, Math.min(50, Math.floor(closes.length * 0.6)));
    const sma200 = computeSMA(closes, Math.min(200, Math.floor(closes.length * 0.8)));
    const { upper: bbUpper, middle: bbMiddle, lower: bbLower } = computeBollingerBands(closes, 20, 2);

    const risk = computeRiskScore(closes);
    const outlook = computeMomentumOutlook(closes);
    const levels = computeSupportResistance(closes);
    const consensus = computeTechnicalConsensus(closes);

    // Compute AI Intelligence dynamically
    const markets = MarketEngine.getMarkets();
    const currentCoin = markets.find((c) => c.id === coinId) ?? {
      id: coinId,
      symbol: COIN_BY_ID[coinId].symbol,
      name: COIN_BY_ID[coinId].name,
      category: COIN_BY_ID[coinId].category,
      image: "",
      current_price: closes[closes.length - 1] ?? COIN_BY_ID[coinId].basePrice,
      market_cap: COIN_BY_ID[coinId].marketCap,
      total_volume: COIN_BY_ID[coinId].volume24h,
      price_change_percentage_24h: 2.5,
    };

    const aiIntelligence = computeCoinAIIntelligence(currentCoin, closes);

    const body: ChartResponse = {
      coinId,
      days,
      points: prices.map(([t, price], i) => ({
        t,
        price,
        rsi: rsi[i] ?? null,
        macd: macdLine[i] ?? null,
        signal: signalLine[i] ?? null,
        hist: histogram[i] ?? null,
        sma20: sma20[i] ?? null,
        sma50: sma50[i] ?? null,
        sma200: sma200[i] ?? null,
        bollingerUpper: bbUpper[i] ?? null,
        bollingerMiddle: bbMiddle[i] ?? null,
        bollingerLower: bbLower[i] ?? null,
      })),
      riskScore: risk.score,
      riskLabel: risk.label,
      consensus,
      levels,
      outlook,
      aiIntelligence,
    };

    return NextResponse.json(body, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not load price history";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

