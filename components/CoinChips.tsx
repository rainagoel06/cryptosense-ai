"use client";

import { useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { COINS, COIN_CATEGORIES, CoinMeta } from "@/lib/coins";
import type { CoinCategory } from "@/types/market";

export default function CoinChips({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const [selectedCategory, setSelectedCategory] = useState<CoinCategory | "All">("All");
  const [query, setQuery] = useState("");

  const filteredCoins = COINS.filter((c) => {
    const matchesCategory = selectedCategory === "All" || c.category === selectedCategory;
    const matchesQuery =
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.symbol.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="panel flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <div className="eyebrow flex items-center gap-1.5 text-accent font-semibold">
            <Sparkles size={13} /> Tracked Assets ({COINS.length})
          </div>
          <h3 className="font-display text-base font-semibold">Select Cryptocurrency</h3>
        </div>

        {/* Search input */}
        <div className="relative min-w-[200px] flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
          <input
            type="text"
            placeholder="Search symbol or name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-surface2 border border-line text-text placeholder:text-muted outline-none focus:border-accent"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        <button
          onClick={() => setSelectedCategory("All")}
          className={`text-xs font-semibold px-3 py-1 rounded-full border transition-all whitespace-nowrap ${
            selectedCategory === "All"
              ? "bg-accent/20 text-accent border-accent/40"
              : "bg-surface2 text-muted border-line hover:text-text"
          }`}
        >
          All ({COINS.length})
        </button>
        {COIN_CATEGORIES.map((cat) => {
          const count = COINS.filter((c) => c.category === cat).length;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-xs font-semibold px-3 py-1 rounded-full border transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? "bg-accent/20 text-accent border-accent/40"
                  : "bg-surface2 text-muted border-line hover:text-text"
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Coin Selector Chips */}
      <div className="flex flex-wrap gap-2 max-h-[160px] overflow-y-auto pr-1">
        {filteredCoins.map((c) => (
          <button
            key={c.id}
            onClick={() => onChange(c.id)}
            className={`font-mono text-[12.5px] font-semibold px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 ${
              c.id === value
                ? "bg-accent text-white border-accent shadow-sm shadow-accent/20 scale-[1.02]"
                : "bg-surface2 border-line text-muted hover:text-text hover:border-line/80"
            }`}
          >
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }} />
            {c.symbol}
            <span className="text-[10.5px] opacity-75 font-sans font-normal">({c.name})</span>
          </button>
        ))}
        {filteredCoins.length === 0 && (
          <div className="text-xs text-muted py-2 px-1">No cryptocurrencies match &quot;{query}&quot;</div>
        )}
      </div>
    </div>
  );
}
