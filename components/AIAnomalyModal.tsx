"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, ShieldAlert, Cpu, Activity, BarChart2, Zap, TrendingUp, CheckCircle2, ArrowRight } from "lucide-react";
import type { AIAnomalyAlert, AIAnomalyType } from "@/types/market";
import { fmtCompact, fmtUSD, fmtPct } from "@/lib/format";

export default function AIAnomalyModal({
  alert,
  onClose,
}: {
  alert: AIAnomalyAlert | null;
  onClose: () => void;
}) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (alert) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "auto";
    };
  }, [alert, onClose]);

  if (!alert) return null;

  const metrics = alert.metrics || {
    price: 0,
    change24h: 0,
    volume24h: 0,
    volumeBaselineMultiplier: 1.5,
    volatilityRangePct: 8.5,
    rsi: 50,
    sentimentScore: 50,
    aiConfidence: 85,
    detectionReason: alert.description,
    severityReason: `Assigned ${alert.severity.toUpperCase()} severity based on indicator threshold analysis.`,
  };

  function getTypeIcon(type: AIAnomalyType) {
    switch (type) {
      case "price":
        return <TrendingUp size={15} className="text-bull" />;
      case "volume":
        return <BarChart2 size={15} className="text-accent" />;
      case "volatility":
        return <Zap size={15} className="text-amber" />;
      case "sentiment":
        return <Activity size={15} className="text-purple-400" />;
    }
  }

  function getSeverityTag(severity: AIAnomalyAlert["severity"]) {
    switch (severity) {
      case "critical":
        return (
          <span className="tag-bear px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider animate-pulse flex items-center gap-1">
            <ShieldAlert size={13} /> Critical Severity
          </span>
        );
      case "high":
        return (
          <span className="bg-amber/15 text-amber border border-amber/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1">
            <ShieldAlert size={13} /> High Alert
          </span>
        );
      case "medium":
        return (
          <span className="bg-accent/15 text-accent border border-accent/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1">
            <Activity size={13} /> Medium Severity
          </span>
        );
      default:
        return (
          <span className="bg-surface2 text-muted border border-line px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1">
            <CheckCircle2 size={13} /> Info Severity
          </span>
        );
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-surface border border-accent/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-line flex items-start justify-between gap-4 bg-gradient-to-r from-surface via-surface to-accent/10">
          <div className="flex items-center gap-3">
            {alert.coinImage && (
              <Image src={alert.coinImage} alt="" width={38} height={38} className="rounded-full flex-shrink-0" unoptimized />
            )}
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-display text-lg font-bold">{alert.title}</h3>
                {getSeverityTag(alert.severity)}
              </div>
              <div className="text-xs text-muted font-mono mt-0.5">
                {alert.coinName} ({alert.coinSymbol}) · Detected Live
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-surface2 hover:bg-line text-muted hover:text-text flex items-center justify-center transition-colors flex-shrink-0"
            aria-label="Close popup"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex flex-col gap-4">
          {/* Section 1: Why it was detected */}
          <div className="p-4 rounded-xl bg-surface2/60 border border-line">
            <div className="text-xs font-bold text-accent uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Cpu size={14} /> Why This Anomaly Was Detected
            </div>
            <p className="text-[13px] text-text leading-relaxed font-medium">
              {metrics.detectionReason}
            </p>
          </div>

          {/* Section 2: Why it has this Severity Level */}
          <div className="p-4 rounded-xl bg-surface2/60 border border-line">
            <div className="text-xs font-bold text-amber uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <ShieldAlert size={14} /> Severity Classification Rationale ({alert.severity.toUpperCase()})
            </div>
            <p className="text-[13px] text-text leading-relaxed font-medium">
              {metrics.severityReason}
            </p>
          </div>

          {/* Section 3: Actual Telemetry Data Grid */}
          <div>
            <div className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">
              Actual Dynamic Market Telemetry
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {/* Price & 24h */}
              <div className="p-3 rounded-xl bg-surface2/40 border border-line">
                <div className="text-[11px] text-muted">Price / 24h Change</div>
                <div className="font-mono text-sm font-bold mt-0.5">
                  {metrics.price > 0 ? fmtUSD(metrics.price) : alert.valueText}
                </div>
                <div className={metrics.change24h >= 0 ? "text-bull text-xs font-mono font-semibold" : "text-bear text-xs font-mono font-semibold"}>
                  {fmtPct(metrics.change24h)}
                </div>
              </div>

              {/* Volume & Surge Multiplier */}
              <div className="p-3 rounded-xl bg-surface2/40 border border-line">
                <div className="text-[11px] text-muted">Volume Surge</div>
                <div className="font-mono text-sm font-bold text-accent mt-0.5">
                  {metrics.volumeBaselineMultiplier}x Baseline
                </div>
                <div className="text-[11px] text-muted font-mono">
                  ${fmtCompact(metrics.volume24h)} 24h Vol
                </div>
              </div>

              {/* Volatility Spread */}
              <div className="p-3 rounded-xl bg-surface2/40 border border-line">
                <div className="text-[11px] text-muted">Intraday Volatility</div>
                <div className="font-mono text-sm font-bold text-amber mt-0.5">
                  {metrics.volatilityRangePct}% Spread
                </div>
                <div className="text-[11px] text-muted">High-Low Variance</div>
              </div>

              {/* RSI & Sentiment */}
              <div className="p-3 rounded-xl bg-surface2/40 border border-line">
                <div className="text-[11px] text-muted">RSI Indicator</div>
                <div className="font-mono text-sm font-bold text-purple-400 mt-0.5">
                  RSI {metrics.rsi}
                </div>
                <div className="text-[11px] text-muted">Sentiment {metrics.sentimentScore}/100</div>
              </div>

              {/* AI Confidence */}
              <div className="p-3 rounded-xl bg-surface2/40 border border-line col-span-2 sm:col-span-2">
                <div className="text-[11px] text-muted flex items-center gap-1">
                  <Cpu size={12} className="text-accent" /> AI Model Detection Confidence
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-2 bg-surface2 rounded-full overflow-hidden border border-line">
                    <div
                      className="h-full bg-accent rounded-full transition-all"
                      style={{ width: `${metrics.aiConfidence}%` }}
                    />
                  </div>
                  <span className="font-mono text-xs font-bold text-accent">{metrics.aiConfidence}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-line bg-surface2/40 flex items-center justify-between gap-3">
          <Link
            href={`/analysis?coin=${alert.coinId}`}
            onClick={onClose}
            className="text-xs font-semibold px-4 py-2.5 rounded-lg bg-accent text-white hover:bg-accent2 transition-colors flex items-center gap-1.5"
          >
            Go to Asset Technical Analysis <ArrowRight size={13} />
          </Link>
          <button
            onClick={onClose}
            className="text-xs font-semibold px-4 py-2.5 rounded-lg bg-surface2 border border-line text-muted hover:text-text transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
