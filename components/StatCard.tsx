import type { ReactNode } from "react";
import ChangeBadge from "./ChangeBadge";

export default function StatCard({
  label,
  value,
  change,
  right,
}: {
  label: string;
  value: string;
  change?: number | null;
  right?: ReactNode;
}) {
  return (
    <div className="panel flex items-center justify-between gap-4">
      <div className="min-w-0">
        <div className="text-[12px] text-muted font-medium truncate">{label}</div>
        <div className="font-display text-xl font-semibold mt-1.5 truncate">{value}</div>
        {change !== undefined && (
          <div className="mt-2">
            <ChangeBadge value={change} />
          </div>
        )}
      </div>
      {right && <div className="flex-shrink-0">{right}</div>}
    </div>
  );
}
