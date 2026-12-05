export default function Pulse({ changePct = 0 }: { changePct?: number | null }) {
  const pct = changePct ?? 0;
  const mag = Math.min(Math.abs(pct), 12);
  const speed = Math.max(0.5, 1.6 - mag / 10);
  const color = pct >= 0 ? "var(--tw-color-bull, #3ED9A0)" : "var(--tw-color-bear, #FF6B6B)";
  const bars = 5;

  return (
    <span className="inline-flex items-end gap-[2px] h-3.5 ml-0.5" aria-hidden="true">
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className="pulse-bar animate-pulse-beat"
          style={{
            background: pct >= 0 ? "#3ED9A0" : "#FF6B6B",
            animationDuration: `${speed}s`,
            animationDelay: `${i * (speed / bars)}s`,
            opacity: 0.35 + (mag / 12) * 0.65,
            height: 5,
          }}
        />
      ))}
    </span>
  );
}
