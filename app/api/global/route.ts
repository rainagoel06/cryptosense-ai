import { NextResponse } from "next/server";
import { MarketEngine } from "@/lib/marketEngine";

export async function GET() {
  try {
    const g = MarketEngine.getGlobal();
    return NextResponse.json(g, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not load global statistics";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
