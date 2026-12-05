// Technical indicator math. Pure functions, no external dependencies —
// safe to run on the server (API routes) or in the browser.

import type { SupportResistance, TechnicalConsensus } from "@/types/market";

export function computeEMA(values: (number | null)[], period: number): (number | null)[] {
  const k = 2 / (period + 1);
  const out: (number | null)[] = new Array(values.length).fill(null);
  let ema: number | null = null;
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v === null || v === undefined) continue;
    ema = ema === null ? v : v * k + ema * (1 - k);
    out[i] = ema;
  }
  return out;
}

/**
 * Wilder's RSI. Returns an array the same length as `closes`, with the
 * first `period` entries null (not enough history to compute yet).
 */
export function computeRSI(closes: number[], period = 14): (number | null)[] {
  const out: (number | null)[] = new Array(closes.length).fill(null);
  if (closes.length < period + 1) return out;

  let gainSum = 0;
  let lossSum = 0;
  for (let i = 1; i <= period; i++) {
    const diff = closes[i]! - closes[i - 1]!;
    if (diff >= 0) gainSum += diff;
    else lossSum -= diff;
  }
  let avgGain = gainSum / period;
  let avgLoss = lossSum / period;
  out[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

  for (let i = period + 1; i < closes.length; i++) {
    const diff = closes[i]! - closes[i - 1]!;
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    out[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  }
  return out;
}

export type MACDResult = {
  macdLine: (number | null)[];
  signalLine: (number | null)[];
  histogram: (number | null)[];
};

/** Standard MACD: EMA(fast) - EMA(slow), signal = EMA(signalPeriod) of that line. */
export function computeMACD(closes: number[], fast = 12, slow = 26, signalPeriod = 9): MACDResult {
  const emaFast = computeEMA(closes, fast);
  const emaSlow = computeEMA(closes, slow);
  const macdLine = closes.map((_, i) =>
    emaFast[i] !== null && emaSlow[i] !== null ? (emaFast[i] as number) - (emaSlow[i] as number) : null
  );

  const macdValsOnly = macdLine.filter((v): v is number => v !== null);
  const signalOnly = computeEMA(macdValsOnly, signalPeriod);

  let cursor = 0;
  const signalLine = macdLine.map((v) => {
    if (v === null) return null;
    const s = signalOnly[cursor];
    cursor++;
    return s ?? null;
  });

  const histogram = macdLine.map((v, i) =>
    v !== null && signalLine[i] !== null ? v - (signalLine[i] as number) : null
  );

  return { macdLine, signalLine, histogram };
}

/** Simple moving average, same-length output with the first (period-1) entries null. */
export function computeSMA(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = new Array(values.length).fill(null);
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i]!;
    if (i >= period) sum -= values[i - period]!;
    if (i >= period - 1) out[i] = sum / period;
  }
  return out;
}

export type BollingerBandsResult = {
  upper: (number | null)[];
  middle: (number | null)[];
  lower: (number | null)[];
};

/** Compute Bollinger Bands (20 period, 2 std dev) */
export function computeBollingerBands(closes: number[], period = 20, multiplier = 2): BollingerBandsResult {
  const middle = computeSMA(closes, period);
  const upper: (number | null)[] = new Array(closes.length).fill(null);
  const lower: (number | null)[] = new Array(closes.length).fill(null);

  for (let i = period - 1; i < closes.length; i++) {
    const sma = middle[i];
    if (sma === null || sma === undefined) continue;
    const slice = closes.slice(i - period + 1, i + 1);
    const variance = slice.reduce((acc, val) => acc + (val - sma) ** 2, 0) / period;
    const stdDev = Math.sqrt(variance);

    upper[i] = sma + multiplier * stdDev;
    lower[i] = sma - multiplier * stdDev;
  }

  return { upper, middle, lower };
}

/** Compute Pivot Point Support & Resistance levels from recent prices */
export function computeSupportResistance(closes: number[]): SupportResistance {
  if (closes.length < 5) {
    const p = closes[closes.length - 1] ?? 100;
    return { pivot: p, r1: p * 1.02, r2: p * 1.05, r3: p * 1.08, s1: p * 0.98, s2: p * 0.95, s3: p * 0.92 };
  }

  const recent = closes.slice(-30);
  const high = Math.max(...recent);
  const low = Math.min(...recent);
  const close = recent[recent.length - 1]!;

  const pivot = (high + low + close) / 3;
  const r1 = 2 * pivot - low;
  const s1 = 2 * pivot - high;
  const r2 = pivot + (high - low);
  const s2 = pivot - (high - low);
  const r3 = high + 2 * (pivot - low);
  const s3 = low - 2 * (high - pivot);

  return {
    pivot: Number(pivot.toFixed(close < 1 ? 6 : 2)),
    r1: Number(r1.toFixed(close < 1 ? 6 : 2)),
    r2: Number(r2.toFixed(close < 1 ? 6 : 2)),
    r3: Number(r3.toFixed(close < 1 ? 6 : 2)),
    s1: Number(s1.toFixed(close < 1 ? 6 : 2)),
    s2: Number(s2.toFixed(close < 1 ? 6 : 2)),
    s3: Number(s3.toFixed(close < 1 ? 6 : 2)),
  };
}

/** Annualized volatility risk score (0-100) */
export function computeRiskScore(closes: number[]): { score: number; label: "Low" | "Medium" | "High" } {
  if (closes.length < 3) return { score: 0, label: "Low" };
  const returns: number[] = [];
  for (let i = 1; i < closes.length; i++) {
    const prev = closes[i - 1]!;
    const cur = closes[i]!;
    if (prev > 0) returns.push(Math.log(cur / prev));
  }
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((a, b) => a + (b - mean) ** 2, 0) / returns.length;
  const dailyVol = Math.sqrt(variance);
  const annualizedPct = dailyVol * Math.sqrt(365) * 100;

  const score = Math.max(0, Math.min(100, Math.round((annualizedPct / 140) * 100)));
  const label = score < 35 ? "Low" : score < 65 ? "Medium" : "High";
  return { score, label };
}

export type MomentumOutlook = {
  label: "Bullish" | "Bearish" | "Mixed";
  tone: "bull" | "bear" | "muted";
  confidence: number;
  signals: { name: string; reading: string; tone: "bull" | "bear" | "muted" }[];
};

/** Compute technical analysis consensus rating (Strong Buy -> Strong Sell) */
export function computeTechnicalConsensus(closes: number[]): TechnicalConsensus {
  const rsiArr = computeRSI(closes, 14);
  const { macdLine, signalLine } = computeMACD(closes, 12, 26, 9);
  const sma20 = computeSMA(closes, 20);
  const sma50 = computeSMA(closes, Math.min(50, Math.floor(closes.length * 0.6)));
  const { upper, lower } = computeBollingerBands(closes, 20, 2);

  const lastClose = closes[closes.length - 1] ?? 0;
  const lastRSI = [...rsiArr].reverse().find((v) => v !== null) ?? 50;
  const lastSMA20 = [...sma20].reverse().find((v) => v !== null) ?? lastClose;
  const lastSMA50 = [...sma50].reverse().find((v) => v !== null) ?? lastClose;
  const lastUpper = [...upper].reverse().find((v) => v !== null) ?? lastClose * 1.05;
  const lastLower = [...lower].reverse().find((v) => v !== null) ?? lastClose * 0.95;

  let buyCount = 0;
  let sellCount = 0;
  let neutralCount = 0;

  // RSI signal
  if (lastRSI <= 30) buyCount += 2;
  else if (lastRSI < 45) sellCount++;
  else if (lastRSI >= 70) sellCount += 2;
  else if (lastRSI > 55) buyCount++;
  else neutralCount++;

  // MACD signal
  const macdRead = readMACD(macdLine, signalLine);
  if (macdRead.tone === "bull") buyCount++;
  else if (macdRead.tone === "bear") sellCount++;
  else neutralCount++;

  // Price vs SMA 20
  if (lastClose > lastSMA20) buyCount++;
  else if (lastClose < lastSMA20) sellCount++;
  else neutralCount++;

  // Price vs SMA 50
  if (lastClose > lastSMA50) buyCount++;
  else if (lastClose < lastSMA50) sellCount++;
  else neutralCount++;

  // Bollinger Bands
  if (lastClose <= lastLower) buyCount += 2; // oversold bounce candidate
  else if (lastClose >= lastUpper) sellCount++;
  else neutralCount++;

  const total = buyCount + sellCount + neutralCount || 1;
  const score = Math.round((buyCount / total) * 100);

  let rating: TechnicalConsensus["rating"] = "Neutral";
  if (score >= 75) rating = "Strong Buy";
  else if (score >= 55) rating = "Buy";
  else if (score <= 25) rating = "Strong Sell";
  else if (score <= 45) rating = "Sell";

  return { rating, score, buyCount, sellCount, neutralCount };
}

export function computeMomentumOutlook(closes: number[]): MomentumOutlook {
  const rsiArr = computeRSI(closes, 14);
  const { macdLine, signalLine } = computeMACD(closes, 12, 26, 9);
  const sma20 = computeSMA(closes, 20);
  const { upper, lower } = computeBollingerBands(closes, 20, 2);

  const lastRSI = [...rsiArr].reverse().find((v) => v !== null) ?? null;
  const macdRead = readMACD(macdLine, signalLine);
  const lastClose = closes[closes.length - 1] ?? null;
  const lastSMA = [...sma20].reverse().find((v) => v !== null) ?? null;
  const lastUpper = [...upper].reverse().find((v) => v !== null) ?? null;
  const lastLower = [...lower].reverse().find((v) => v !== null) ?? null;

  const signals: MomentumOutlook["signals"] = [];

  if (lastRSI !== null) {
    const tone = lastRSI >= 55 ? "bull" : lastRSI <= 45 ? "bear" : "muted";
    signals.push({ name: "RSI (14)", reading: `${lastRSI.toFixed(0)} (${readRSI(lastRSI).label})`, tone });
  }
  signals.push({ name: "MACD Trend", reading: macdRead.label, tone: macdRead.tone });
  if (lastClose !== null && lastSMA !== null) {
    const tone = lastClose > lastSMA ? "bull" : lastClose < lastSMA ? "bear" : "muted";
    signals.push({ name: "Price vs SMA(20)", reading: tone === "bull" ? "Above" : tone === "bear" ? "Below" : "At", tone });
  }
  if (lastClose !== null && lastUpper !== null && lastLower !== null) {
    const bbTone = lastClose <= lastLower ? "bull" : lastClose >= lastUpper ? "bear" : "muted";
    const bbLabel = lastClose <= lastLower ? "At Lower Band (Oversold)" : lastClose >= lastUpper ? "At Upper Band (Overbought)" : "Inside Bands";
    signals.push({ name: "Bollinger Position", reading: bbLabel, tone: bbTone });
  }

  const bullCount = signals.filter((s) => s.tone === "bull").length;
  const bearCount = signals.filter((s) => s.tone === "bear").length;
  const total = signals.length || 1;

  let label: MomentumOutlook["label"] = "Mixed";
  let tone: MomentumOutlook["tone"] = "muted";
  const agree = Math.max(bullCount, bearCount);

  if (bullCount > bearCount) {
    label = "Bullish";
    tone = "bull";
  } else if (bearCount > bullCount) {
    label = "Bearish";
    tone = "bear";
  }

  const confidence = Math.round((agree / total) * 100);
  return { label, tone, confidence, signals };
}

export function readRSI(v: number | null | undefined): { label: string; tone: "bull" | "bear" | "muted" } {
  if (v === null || v === undefined) return { label: "—", tone: "muted" };
  if (v >= 70) return { label: "Overbought", tone: "bear" };
  if (v <= 30) return { label: "Oversold", tone: "bull" };
  return { label: "Neutral", tone: "muted" };
}

export function readMACD(
  macdArr: (number | null)[],
  sigArr: (number | null)[]
): { label: string; tone: "bull" | "bear" | "muted" } {
  let i = macdArr.length - 1;
  while (i > 0 && (macdArr[i] === null || sigArr[i] === null)) i--;
  if (i <= 0) return { label: "—", tone: "muted" };

  const cur = (macdArr[i] as number) - (sigArr[i] as number);
  const prevSignal = sigArr[i - 1] ?? sigArr[i];
  const prev = (macdArr[i - 1] as number) - (prevSignal as number);

  if (cur > 0 && prev <= 0) return { label: "Bullish crossover", tone: "bull" };
  if (cur < 0 && prev >= 0) return { label: "Bearish crossover", tone: "bear" };
  return cur > 0 ? { label: "Above signal", tone: "bull" } : { label: "Below signal", tone: "bear" };
}
