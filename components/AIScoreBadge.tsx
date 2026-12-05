"use client";

import type { AIScoreBreakdown } from "@/types/market";
import { Sparkles } from "lucide-react";

export function getAIScoreColor(score: number): { text: string; bg: string; border: string; rating: string } {
  if (score >= 80) {
    return {
      text: "#3ED9A0",
      bg: "rgba(62, 217, 160, 0.12)",
      border: "rgba(62, 217, 160, 0.3)",
      rating: "Exceptional",
    };
  }
  if (score >= 65) {
    return {
      text: "#00E5FF",
      bg: "rgba(0, 229, 255, 0.12)",
      border: "rgba(0, 229, 255, 0.3)",
      rating: "Strong",
    };
  }
  if (score >= 45) {
    return {
      text: "#F2B84B",
      bg: "rgba(242, 184, 75, 0.12)",
      border: "rgba(242, 184, 75, 0.3)",
      rating: "Neutral",
    };
  }
  if (score >= 30) {
    return {
      text: "#FF9F43",
      bg: "rgba(255, 159, 67, 0.12)",
      border: "rgba(255, 159, 67, 0.3)",
      rating: "Caution",
    };
  }
  return {
    text: "#FF6B6B",
    bg: "rgba(255, 107, 107, 0.12)",
    border: "rgba(255, 107, 107, 0.3)",
    rating: "High Risk",
  };
}

export default function AIScoreBadge({
  score,
  rating,
  size = "md",
}: {
  score: number;
  rating?: AIScoreBreakdown["rating"];
  size?: "sm" | "md" | "lg";
}) {
  const styles = getAIScoreColor(score);
  const displayRating = rating || styles.rating;

  if (size === "sm") {
    return (
      <div
        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11.5px] font-mono font-bold border"
        style={{ color: styles.text, backgroundColor: styles.bg, borderColor: styles.border }}
      >
        <Sparkles size={11} className="shrink-0" />
        <span>{score}</span>
        <span className="text-[10px] opacity-75 font-sans font-medium uppercase tracking-wider">{displayRating}</span>
      </div>
    );
  }

  if (size === "lg") {
    return (
      <div
        className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl font-mono font-bold border shadow-sm"
        style={{ color: styles.text, backgroundColor: styles.bg, borderColor: styles.border }}
      >
        <Sparkles size={18} className="shrink-0 animate-pulse" />
        <span className="text-xl">{score}</span>
        <span className="text-xs opacity-90 font-sans font-semibold uppercase tracking-wider">{displayRating}</span>
      </div>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-bold border"
      style={{ color: styles.text, backgroundColor: styles.bg, borderColor: styles.border }}
    >
      <Sparkles size={13} className="shrink-0" />
      <span>{score}/100</span>
      <span className="text-[11px] opacity-80 font-sans font-semibold">{displayRating}</span>
    </div>
  );
}
