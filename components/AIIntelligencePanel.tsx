"use client";

import { useState } from "react";
import { Sparkles, Brain, Activity, TrendingUp, ShieldAlert, Cpu, BarChart2, CheckCircle2, ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import type { AIAnomalyAlert, CoinAIIntelligence, MarketCoin } from "@/types/market";
import Gauge from "./Gauge";
import AIScoreBadge, { getAIScoreColor } from "./AIScoreBadge";
import AIAnomalyModal from "./AIAnomalyModal";
import { fmtPct } from "@/lib/format";

export default function AIIntelligencePanel({
  aiIntelligence,
  coin,
}: {
  aiIntelligence?: CoinAIIntelligence;
  coin?: MarketCoin;
}) {
  const [selectedAlert, setSelectedAlert] = useState<AIAnomalyAlert | null>(null);
  const [showAllAnomalies, setShowAllAnomalies] = useState(false);

  if (!aiIntelligence) return null;

  const { score, anomalies } = aiIntelligence;
  const scoreStyle = getAIScoreColor(score.overallScore);
  const displayedAnomalies = showAllAnomalies ? anomalies : anomalies.slice(0, 3);

  const mlTone = score.mlTrend === "Bullish" ? "#3ED9A0" : score.mlTrend === "Bearish" ? "#FF6B6B" : "#7C8898";

  return (
    <>
      <div className="panel border border-accent/30 bg-gradient-to-b from-surface via-surface to-accent/5">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 flex-wrap pb-4 border-b border-line">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-purple-600 flex items-center justify-center text-white shadow-lg shadow-accent/20">
              <Brain size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold">AI Crypto Intelligence</h2>
                <span className="bg-accent/15 text-accent text-[11px] font-mono font-bold px-2 py-0.5 rounded-md border border-accent/30">
                  DYNAMIC ML ENGINE
                </span>
              </div>
              <p className="text-[12px] text-muted">
                Real-time multi-dimensional scoring: Technical Analysis, Sentiment, ML Predictive Modeling & Risk
              </p>
            </div>
          </div>

          <AIScoreBadge score={score.overallScore} rating={score.rating} size="lg" />
        </div>

        {/* Main Grid: AI Score & Explanation Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-5 my-5 items-center">
          {/* Score Gauge */}
          <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-surface2/60 border border-line text-center">
            <Gauge value={score.overallScore} color={scoreStyle.text} size={110} />
            <div className="font-display text-2xl font-bold mt-2" style={{ color: scoreStyle.text }}>
              {score.overallScore}
              <span className="text-muted text-sm font-normal">/100</span>
            </div>
            <div className="text-xs font-semibold uppercase tracking-wider mt-0.5" style={{ color: scoreStyle.text }}>
              {score.rating}
            </div>
          </div>

          {/* AI Explanation Box */}
          <div className="p-4.5 rounded-2xl bg-surface2/60 border border-line flex flex-col justify-between h-full">
            <div>
              <div className="text-[12px] font-bold text-accent uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles size={14} /> AI Engine Executive Explanation
              </div>
              <p className="text-[13.5px] text-text leading-relaxed font-medium">{score.explanation}</p>
            </div>

            <div className="flex items-center gap-4 mt-3 pt-3 border-t border-line/60 text-[12px] text-muted flex-wrap">
              <span className="flex items-center gap-1">
                <CheckCircle2 size={13} className="text-bull" /> Live dynamic telemetry
              </span>
              <span className="flex items-center gap-1 font-mono font-semibold" style={{ color: mlTone }}>
                ML Forecast: {score.mlPredictedChangePct >= 0 ? "+" : ""}{score.mlPredictedChangePct}% ({score.mlTrend})
              </span>
            </div>
          </div>
        </div>

        {/* 4 Pillars Breakdown */}
        <div className="mb-5">
          <div className="text-[12px] font-semibold text-muted uppercase tracking-wider mb-3">
            4-Pillar Scoring Breakdown
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Pillar 1: Technical Analysis */}
            <div className="p-3.5 rounded-xl bg-surface2/50 border border-line flex items-center justify-between">
              <div>
                <div className="text-[11.5px] text-muted font-medium flex items-center gap-1">
                  <BarChart2 size={13} className="text-accent" /> Technical Analysis
                </div>
                <div className="font-display text-xl font-bold mt-1 text-accent">{score.technicalScore}/100</div>
                <div className="text-[11px] text-muted mt-0.5">RSI, MACD & Moving Averages</div>
              </div>
              <Gauge value={score.technicalScore} color="#38BDF8" size={54} />
            </div>

            {/* Pillar 2: Sentiment */}
            <div className="p-3.5 rounded-xl bg-surface2/50 border border-line flex items-center justify-between">
              <div>
                <div className="text-[11.5px] text-muted font-medium flex items-center gap-1">
                  <Activity size={13} className="text-purple-400" /> Market Sentiment
                </div>
                <div className="font-display text-xl font-bold mt-1 text-purple-400">{score.sentimentScore}/100</div>
                <div className="text-[11px] text-muted mt-0.5">Volume & Social Velocity</div>
              </div>
              <Gauge value={score.sentimentScore} color="#C084FC" size={54} />
            </div>

            {/* Pillar 3: ML Prediction */}
            <div className="p-3.5 rounded-xl bg-surface2/50 border border-line flex items-center justify-between">
              <div>
                <div className="text-[11.5px] text-muted font-medium flex items-center gap-1">
                  <Cpu size={13} style={{ color: mlTone }} /> ML Prediction
                </div>
                <div className="font-display text-xl font-bold mt-1" style={{ color: mlTone }}>
                  {score.mlPredictionScore}/100
                </div>
                <div className="text-[11px] font-semibold mt-0.5" style={{ color: mlTone }}>
                  {score.mlTrend} ({fmtPct(score.mlPredictedChangePct)})
                </div>
              </div>
              <Gauge value={score.mlPredictionScore} color={mlTone} size={54} />
            </div>

            {/* Pillar 4: Risk Profile */}
            <div className="p-3.5 rounded-xl bg-surface2/50 border border-line flex items-center justify-between">
              <div>
                <div className="text-[11.5px] text-muted font-medium flex items-center gap-1">
                  <ShieldAlert size={13} className="text-amber" /> Risk & Stability
                </div>
                <div className="font-display text-xl font-bold mt-1 text-amber">{score.riskScore}/100</div>
                <div className="text-[11px] text-muted mt-0.5">Volatility & Drawdown Rating</div>
              </div>
              <Gauge value={score.riskScore} color="#F2B84B" size={54} />
            </div>
          </div>
        </div>

        {/* Anomaly Detection Section */}
        <div>
          <div className="text-[12px] font-semibold text-muted uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
            <ShieldAlert size={14} className="text-amber" /> AI Anomaly Detection Alerts ({anomalies.length})
          </div>

          {anomalies.length === 0 ? (
            <div className="p-3.5 rounded-xl bg-surface2/40 border border-line text-[12.5px] text-muted flex items-center gap-2">
              <CheckCircle2 size={16} className="text-bull flex-shrink-0" />
              No unusual price, volume, volatility, or sentiment anomalies detected for this asset.
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-2">
                {displayedAnomalies.map((alert) => (
                  <div
                    key={alert.id}
                    onClick={() => setSelectedAlert(alert)}
                    className="p-3.5 rounded-xl bg-surface2/70 hover:bg-surface2 border border-line hover:border-accent/40 transition-colors flex items-start justify-between gap-3 cursor-pointer group"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-[13.5px] group-hover:text-accent transition-colors">{alert.title}</span>
                        <span className="text-[10px] uppercase font-mono font-semibold px-2 py-0.5 rounded-md bg-accent/15 text-accent border border-accent/30">
                          {alert.type}
                        </span>
                      </div>
                      <p className="text-[12px] text-muted mt-0.5">{alert.description}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="font-mono text-xs font-bold text-accent">{alert.valueText}</div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAlert(alert);
                        }}
                        className="text-[11px] font-semibold text-accent hover:underline flex items-center gap-0.5 justify-end mt-1"
                      >
                        Analyze <ArrowRight size={11} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* View More / Show Less Button */}
              {anomalies.length > 3 && (
                <div className="mt-3 text-center">
                  <button
                    type="button"
                    onClick={() => setShowAllAnomalies((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-accent2 bg-surface2 hover:bg-line/60 px-4 py-1.5 rounded-xl border border-accent/20 transition-all"
                  >
                    {showAllAnomalies ? (
                      <>
                        Show Less <ChevronUp size={14} />
                      </>
                    ) : (
                      <>
                        View More ({anomalies.length - 3} more alerts) <ChevronDown size={14} />
                      </>
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <AIAnomalyModal alert={selectedAlert} onClose={() => setSelectedAlert(null)} />
    </>
  );
}


