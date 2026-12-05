import { ArrowUp, ArrowDown } from "lucide-react";
import { fmtPct } from "@/lib/format";

export default function ChangeBadge({ value }: { value: number | null | undefined }) {
  if (value === null || value === undefined) return <span className="text-muted">—</span>;
  const up = value >= 0;
  return (
    <span className={`inline-flex items-center gap-[3px] font-semibold font-mono text-[13px] ${up ? "chg-up" : "chg-down"}`}>
      {up ? <ArrowUp size={13} strokeWidth={2.5} /> : <ArrowDown size={13} strokeWidth={2.5} />}
      {fmtPct(value)}
    </span>
  );
}
