import { NextResponse } from "next/server";
import { recommendations } from "@/features/ai/processing-data";

export function GET() {
  return NextResponse.json({ data: recommendations, meta: { total: recommendations.length } });
}
