"use client";

import { RadioTower, RefreshCw } from "lucide-react";

export default function EmptyState({
  title,
  detail,
  onRetry,
}: {
  title: string;
  detail?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-2 py-10 px-5 text-center text-muted">
      <RadioTower size={22} strokeWidth={1.5} />
      <div className="font-semibold text-text text-sm">{title}</div>
      {detail && <div className="text-[12.5px]">{detail}</div>}
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-1.5 inline-flex items-center gap-1.5 bg-surface2 border border-line text-text text-[12.5px] font-semibold px-3.5 py-1.5 rounded-lg hover:border-amber transition-colors"
        >
          <RefreshCw size={14} /> Retry
        </button>
      )}
    </div>
  );
}
