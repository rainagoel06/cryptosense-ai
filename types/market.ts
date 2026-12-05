export type CoinCategory = "Majors" | "Layer 1" | "DeFi" | "AI & Data" | "Layer 2" | "Memes" | "Payments";

export type AIAnomalyType = "price" | "volume" | "volatility" | "sentiment";
export type AIAnomalySeverity = "critical" | "high" | "medium" | "info";

export type AIAnomalyAlert = {
  id: string;
  coinId: string;
  coinSymbol: string;
  coinName: string;
  coinImage: string;
  type: AIAnomalyType;
  severity: AIAnomalySeverity;
  title: string;
  description: string;
  valueText: string;
  timestamp: string;
  metrics?: {
    price: number;
    change24h: number;
    volume24h: number;
    volumeBaselineMultiplier: number;
    volatilityRangePct: number;
    rsi: number;
    sentimentScore: number;
    aiConfidence: number;
    detectionReason: string;
    severityReason: string;
  };
};

export type AIScoreBreakdown = {
  overallScore: number; // 0 to 100
  rating: "Exceptional" | "Strong" | "Neutral" | "Caution" | "High Risk";
  technicalScore: number; // 0 to 100
  sentimentScore: number; // 0 to 100
  mlPredictionScore: number; // 0 to 100
  mlPredictedChangePct: number; // e.g. +3.4% or -2.1%
  mlTrend: "Bullish" | "Bearish" | "Neutral";
  riskScore: number; // 0 to 100 (higher means lower risk / higher stability)
  explanation: string;
};

export type CoinAIIntelligence = {
  coinId: string;
  score: AIScoreBreakdown;
  anomalies: AIAnomalyAlert[];
};

export type MarketCoin = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  category: CoinCategory;
  current_price: number;
  market_cap: number;
  total_volume: number;
  price_change_percentage_24h: number | null;
  high_24h?: number;
  low_24h?: number;
  ath?: number;
  sparkline?: number[];
  aiIntelligence?: CoinAIIntelligence;
};

export type MarketsResponse = {
  coins: MarketCoin[];
  aiAnomalies: AIAnomalyAlert[];
  updatedAt: string;
};

export type ChartPoint = {
  t: number;
  price: number;
  rsi: number | null;
  macd: number | null;
  signal: number | null;
  hist: number | null;
  sma20: number | null;
  sma50: number | null;
  sma200: number | null;
  bollingerUpper: number | null;
  bollingerMiddle: number | null;
  bollingerLower: number | null;
};

export type SupportResistance = {
  pivot: number;
  r1: number;
  r2: number;
  r3: number;
  s1: number;
  s2: number;
  s3: number;
};

export type TechnicalConsensus = {
  rating: "Strong Buy" | "Buy" | "Neutral" | "Sell" | "Strong Sell";
  score: number; // 0 to 100
  buyCount: number;
  sellCount: number;
  neutralCount: number;
};

export type ChartResponse = {
  coinId: string;
  days: number;
  points: ChartPoint[];
  riskScore: number;
  riskLabel: "Low" | "Medium" | "High";
  consensus: TechnicalConsensus;
  levels: SupportResistance;
  outlook: {
    label: "Bullish" | "Bearish" | "Mixed";
    tone: "bull" | "bear" | "muted";
    confidence: number;
    signals: { name: string; reading: string; tone: "bull" | "bear" | "muted" }[];
  };
  aiIntelligence: CoinAIIntelligence;
};

export type GlobalStats = {
  totalMarketCapUsd: number | null;
  totalVolumeUsd: number | null;
  btcDominance: number | null;
  marketCapChangePct24h: number | null;
};

