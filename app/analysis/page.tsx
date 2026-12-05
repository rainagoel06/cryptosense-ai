import { Suspense } from "react";
import Shell from "@/components/Shell";
import AnalysisClient from "@/components/AnalysisClient";

export default function AnalysisPage() {
  return (
    <Shell>
      <Suspense fallback={<div className="text-muted text-sm">Loading…</div>}>
        <AnalysisClient />
      </Suspense>
    </Shell>
  );
}
