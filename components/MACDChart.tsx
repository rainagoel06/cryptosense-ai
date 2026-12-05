"use client";

import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from "recharts";
import { readMACD } from "@/lib/indicators";
import type { ChartPoint } from "@/types/market";

type Row = ChartPoint & { date: string };

export default function MACDChart({ data }: { data: Row[] }) {
  const macdArr = data.map((d) => d.macd);
  const sigArr = data.map((d) => d.signal);
  const read = readMACD(macdArr, sigArr);

  return (
    <div>
      <div className="flex items-center justify-between mb-0.5">
        <span className="text-[11.5px] font-semibold text-muted uppercase tracking-wide">MACD (12, 26, 9)</span>
        <span className={`tag tag-${read.tone}`}>{read.label}</span>
      </div>
      <ResponsiveContainer width="100%" height={130}>
        <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#232C36" vertical={false} />
          <XAxis dataKey="date" hide />
          <YAxis tick={{ fill: "#7C8898", fontSize: 10 }} axisLine={false} tickLine={false} width={40} tickFormatter={(v: number) => v.toFixed(2)} />
          <ReferenceLine y={0} stroke="#232C36" />
          <Tooltip
            contentStyle={{ background: "#182029", border: "1px solid #232C36", borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: "#7C8898", fontSize: 10.5 }}
            formatter={(value: number) => [value?.toFixed ? value.toFixed(3) : value, "Histogram"]}
          />
          <Bar dataKey="hist">
            {data.map((d, i) => (
              <Cell key={i} fill={(d.hist ?? 0) >= 0 ? "#3ED9A0" : "#FF6B6B"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
