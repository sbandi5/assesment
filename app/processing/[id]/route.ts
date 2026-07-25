import { NextResponse } from "next/server";
import { getProcessingRun, processingStages } from "@/features/ai/processing-data";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const run = getProcessingRun(id);
  if (!run) return NextResponse.json({ error: "Processing run not found" }, { status: 404 });
  return NextResponse.json({ data: { ...run, stages: processingStages } });
}
