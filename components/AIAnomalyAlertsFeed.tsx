"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShieldAlert, Zap, TrendingUp, BarChart2, Activity, BellRing, ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import type { AIAnomalyAlert, AIAnomalyType } from "@/types/market";
import AIAnomalyModal from "./AIAnomalyModal";

export default function AIAnomalyAlertsFeed({ alerts }: { alerts: AIAnomalyAlert[] }) {
  const [filter, setFilter] = useState<AIAnomalyType | "all">("all");
  const [selectedAlert, setSelectedAlert] = useState<AIAnomalyAlert | null>(null);
  const [showAll, setShowAll] = useState(false);

  const filteredAlerts = filter === "all" ? alerts : alerts.filter((a) => a.type === filter);
  const displayedAlerts = showAll ? filteredAlerts : filteredAlerts.slice(0, 3);

  function handleFilterChange(newFilter: AIAnomalyType | "all") {
    setFilter(newFilter);
    setShowAll(false);
  }

  function getIcon(type: AIAnomalyType) {
    switch (type) {
      case "price":
        return <TrendingUp size={14} className="text-bull" />;
      case "volume":
        return <BarChart2 size={14} className="text-accent" />;
      case "volatility":
        return <Zap size={14} className="text-amber" />;
      case "sentiment":
        return <Activity size={14} className="text-purple-400" />;
    }
  }

  function getSeverityBadge(severity: AIAnomalyAlert["severity"]) {
    switch (severity) {
      case "critical":
        return <span className="tag-bear px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider animate-pulse">Critical</span>;
      case "high":
        return <span className="bg-amber/15 text-amber border border-amber/30 px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider">High Alert</span>;
      case "medium":
        return <span className="bg-accent/15 text-accent border border-accent/30 px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider">Medium</span>;
      default:
        return <span className="bg-surface2 text-muted border border-line px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider">Info</span>;
    }
  }

  return (
    <>
      <div className="panel border border-accent/20 bg-gradient-to-br from-surface via-surface to-accent/5">
        <div className="flex items-center justify-between gap-4 flex-wrap mb-5 md:mb-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber/15 text-amber flex items-center justify-center border border-amber/30">
              <BellRing size={17} className="animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-bold">AI Anomaly Real-Time Alerts</h2>
                <span className="w-2 h-2 rounded-full bg-bull animate-ping" />
              </div>
              <p className="text-[12px] text-muted mt-0.5">Neural pattern recognition for price, volume, volatility & sentiment spikes</p>
            </div>
          </div>

          {/* Category filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {(["all", "price", "volume", "volatility", "sentiment"] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => handleFilterChange(cat)}
                className={`text-xs font-semibold px-2.5 py-1 rounded-lg border capitalize transition-all ${
                  filter === cat
                    ? "bg-accent text-white border-accent"
                    : "bg-surface2 text-muted border-line hover:text-text"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredAlerts.length === 0 ? (
          <div className="py-8 text-center text-muted text-xs bg-surface2/50 rounded-xl border border-line">
            No active anomalies detected under &quot;{filter}&quot; category. All systems normal.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
              {displayedAlerts.map((alert) => (
                <div
                  key={alert.id}
                  onClick={() => setSelectedAlert(alert)}
                  className="group p-4 sm:p-4.5 rounded-xl bg-surface2/70 hover:bg-surface2 border border-line hover:border-accent/40 transition-all flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        {alert.coinImage && (
                          <Image src={alert.coinImage} alt="" width={20} height={20} className="rounded-full flex-shrink-0" unoptimized />
                        )}
                        <span className="font-mono font-bold text-xs">{alert.coinSymbol}</span>
                        <div className="flex items-center gap-1 text-[11px] font-semibold text-muted bg-surface/80 px-2 py-0.5 rounded-md border border-line">
                          {getIcon(alert.type)}
                          <span className="capitalize">{alert.type}</span>
                        </div>
                      </div>
                      {getSeverityBadge(alert.severity)}
                    </div>

                    <div className="font-semibold text-[13px] group-hover:text-accent transition-colors flex items-center justify-between">
                      <span>{alert.title}</span>
                    </div>

                    <p className="text-[11.5px] text-muted leading-relaxed mt-2 line-clamp-2">{alert.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-line/60 flex items-center justify-between text-[11px]">
                    <span className="font-mono font-bold text-accent">{alert.valueText}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedAlert(alert);
                      }}
                      className="text-accent font-semibold flex items-center gap-1 hover:text-accent2 hover:underline group-hover:translate-x-0.5 transition-transform"
                    >
                      Analyze <ArrowRight size={11} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* View More / Show Less Button */}
            {filteredAlerts.length > 3 && (
              <div className="mt-5 text-center pt-3.5 border-t border-line/50">
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-accent2 bg-surface2 hover:bg-line/60 px-4 py-2 rounded-xl border border-accent/20 transition-all"
                >
                  {showAll ? (
                    <>
                      Show Less <ChevronUp size={14} />
                    </>
                  ) : (
                    <>
                      View More ({filteredAlerts.length - 3} more alerts) <ChevronDown size={14} />
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <AIAnomalyModal alert={selectedAlert} onClose={() => setSelectedAlert(null)} />
    </>
  );
}


