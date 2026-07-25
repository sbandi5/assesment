import { NextResponse } from "next/server";
import { processingRuns } from "@/features/ai/processing-data";

export function GET() {
  return NextResponse.json({ data: processingRuns, meta: { total: processingRuns.length } });
}
