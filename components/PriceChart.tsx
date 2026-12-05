"use client";

import { useState } from "react";
import { AreaChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { fmtUSD } from "@/lib/format";
import type { ChartPoint } from "@/types/market";

type Row = ChartPoint & { date: string };

export default function PriceChart({ data }: { data: Row[] }) {
  const [showSMA20, setShowSMA20] = useState(true);
  const [showSMA50, setShowSMA50] = useState(false);
  const [showBB, setShowBB] = useState(false);

  return (
    <div className="mt-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
        <div className="text-[11.5px] font-semibold text-muted uppercase tracking-wide">Price History & Indicators</div>
        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={() => setShowSMA20(!showSMA20)}
            className={`px-2 py-0.5 rounded font-mono text-[11px] border transition-colors ${
              showSMA20 ? "bg-amber/20 border-amber text-amber font-semibold" : "bg-surface2 border-line text-muted"
            }`}
          >
            SMA 20
          </button>
          <button
            onClick={() => setShowSMA50(!showSMA50)}
            className={`px-2 py-0.5 rounded font-mono text-[11px] border transition-colors ${
              showSMA50 ? "bg-sky-400/20 border-sky-400 text-sky-400 font-semibold" : "bg-surface2 border-line text-muted"
            }`}
          >
            SMA 50
          </button>
          <button
            onClick={() => setShowBB(!showBB)}
            className={`px-2 py-0.5 rounded font-mono text-[11px] border transition-colors ${
              showBB ? "bg-purple-400/20 border-purple-400 text-purple-400 font-semibold" : "bg-surface2 border-line text-muted"
            }`}
          >
            Bollinger Bands
          </button>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={250}>
        <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F2B84B" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#F2B84B" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#232C36" vertical={false} />
          <XAxis dataKey="date" tick={{ fill: "#7C8898", fontSize: 11 }} axisLine={{ stroke: "#232C36" }} tickLine={false} minTickGap={40} />
          <YAxis
            domain={["auto", "auto"]}
            tick={{ fill: "#7C8898", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={75}
            tickFormatter={(v: number) => fmtUSD(v, v < 1 ? 4 : 0)}
          />
          <Tooltip
            contentStyle={{ background: "#182029", border: "1px solid #232C36", borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: "#7C8898", fontSize: 10.5 }}
            formatter={(value: number, name: string) => {
              const labelMap: Record<string, string> = {
                price: "Price",
                sma20: "SMA (20)",
                sma50: "SMA (50)",
                bollingerUpper: "BB Upper",
                bollingerLower: "BB Lower",
              };
              return [fmtUSD(value), labelMap[name] || name];
            }}
          />
          <Area type="monotone" dataKey="price" stroke="#F2B84B" strokeWidth={1.75} fill="url(#priceFill)" />
          {showSMA20 && <Line type="monotone" dataKey="sma20" stroke="#F2B84B" strokeDasharray="3 3" strokeWidth={1.2} dot={false} isAnimationActive={false} />}
          {showSMA50 && <Line type="monotone" dataKey="sma50" stroke="#38BDF8" strokeDasharray="4 4" strokeWidth={1.2} dot={false} isAnimationActive={false} />}
          {showBB && (
            <>
              <Line type="monotone" dataKey="bollingerUpper" stroke="#C084FC" strokeDasharray="2 2" strokeWidth={1} dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="bollingerLower" stroke="#C084FC" strokeDasharray="2 2" strokeWidth={1} dot={false} isAnimationActive={false} />
            </>
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
