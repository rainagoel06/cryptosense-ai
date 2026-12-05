"use client";

import AppTopBar from "./AppTopBar";
import { COINS, COIN_CATEGORIES } from "@/lib/coins";
import { ShieldCheck, Zap, Database } from "lucide-react";

export default function SettingsClient() {
  return (
    <div>
      <AppTopBar title="Settings" subtitle="Engine architecture & system configuration" />

      <div className="grid gap-4.5 max-w-2xl">
        <div className="panel border border-accent/30 bg-accent/5">
          <div className="flex items-center gap-2 font-display text-base font-semibold text-accent mb-1">
            <Zap size={18} /> Standalone Local Engine Active
          </div>
          <p className="text-[12.5px] text-muted leading-relaxed">
            CryptoSense AI runs on a pure, self-contained market & technical analysis engine. It operates with 0ms network latency, 100% offline reliability, and zero external API dependencies or rate limits.
          </p>
        </div>

        <div className="panel">
          <div className="flex items-center gap-2 font-display text-base font-semibold mb-1">
            <Database size={18} className="text-amber" /> Tracked Assets ({COINS.length})
          </div>
          <p className="text-[12.5px] text-muted mb-3">
            Tracked across {COIN_CATEGORIES.length} major sector categories: {COIN_CATEGORIES.join(", ")}. Configured in <code className="font-mono text-[11.5px] bg-surface2 px-1.5 py-0.5 rounded">lib/coins.ts</code>.
          </p>
          <div className="flex flex-wrap gap-1.5 max-h-[180px] overflow-y-auto">
            {COINS.map((c) => (
              <span key={c.id} className="font-mono text-[11.5px] bg-surface2 border border-line px-2 py-1 rounded-md text-muted flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.color }} />
                {c.symbol}
                <span className="text-[10px] text-muted opacity-75 font-sans">({c.category})</span>
              </span>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="flex items-center gap-2 font-display text-base font-semibold mb-1">
            <ShieldCheck size={18} className="text-bull" /> Data & Privacy
          </div>
          <p className="text-[12.5px] text-muted leading-relaxed">
            Watchlist selections and technical preferences are saved strictly in your local browser storage. No user telemetry, API credentials, or external data tracking are stored or requested.
          </p>
        </div>
      </div>
    </div>
  );
}
