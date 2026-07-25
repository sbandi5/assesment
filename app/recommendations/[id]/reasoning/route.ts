import { NextResponse } from "next/server";
import { getRecommendation } from "@/features/ai/processing-data";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const recommendation = getRecommendation(id);
  if (!recommendation)
    return NextResponse.json({ error: "Recommendation not found" }, { status: 404 });
  return NextResponse.json({
    data: {
      recommendationId: recommendation.id,
      confidence: recommendation.confidence,
      reasoning: recommendation.reasoning,
      evidence: recommendation.evidence,
      businessRule: recommendation.businessRule,
      potentialImpact: recommendation.potentialImpact,
    },
  });
}
