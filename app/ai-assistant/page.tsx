import { Bot } from "lucide-react";
import { PlaceholderPage } from "@/features/shared/components/placeholder-page";
export default function AIAssistantPage() {
  return (
    <PlaceholderPage
      title="AI Assistant"
      description="Review evidence-backed suggestions with human control."
      icon={Bot}
      emptyTitle="No AI suggestions to review"
      emptyDescription="Recommendations will appear here with evidence and confidence context."
      primaryAction="Start analysis"
    />
  );
}
