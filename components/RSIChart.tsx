"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from "recharts";
import { readRSI } from "@/lib/indicators";
import type { ChartPoint } from "@/types/market";

type Row = ChartPoint & { date: string };

export default function RSIChart({ data, lastRSI }: { data: Row[]; lastRSI: number | null }) {
  const read = readRSI(lastRSI);
  return (
    <div>
      <div className="flex items-center justify-between mb-0.5">
        <span className="text-[11.5px] font-semibold text-muted uppercase tracking-wide">RSI (14)</span>
        <span className={`tag tag-${read.tone}`}>{read.label}</span>
      </div>
      <ResponsiveContainer width="100%" height={130}>
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#232C36" vertical={false} />
          <XAxis dataKey="date" hide />
          <YAxis domain={[0, 100]} tick={{ fill: "#7C8898", fontSize: 10 }} axisLine={false} tickLine={false} width={28} ticks={[30, 50, 70]} />
          <ReferenceLine y={70} stroke="#FF6B6B" strokeDasharray="3 3" strokeOpacity={0.5} />
          <ReferenceLine y={30} stroke="#3ED9A0" strokeDasharray="3 3" strokeOpacity={0.5} />
          <Tooltip
            contentStyle={{ background: "#182029", border: "1px solid #232C36", borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: "#7C8898", fontSize: 10.5 }}
            formatter={(value: number) => [value?.toFixed ? value.toFixed(1) : value, "RSI"]}
          />
          <Line type="monotone" dataKey="rsi" stroke="#E9EEF3" strokeWidth={1.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
