"use client";

import { LineChart, Line, ResponsiveContainer } from "recharts";

export default function MiniSpark({ points, positive }: { points: number[]; positive: boolean }) {
  const data = points.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width="100%" height={36}>
      <LineChart data={data}>
        <Line type="monotone" dataKey="v" stroke={positive ? "#3ED9A0" : "#FF6B6B"} strokeWidth={1.75} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
