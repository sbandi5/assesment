import { MessagesSquare } from "lucide-react";
import { PlaceholderPage } from "@/features/shared/components/placeholder-page";
export default function MessagesPage() {
  return (
    <PlaceholderPage
      title="Messages"
      description="Contextual client and firm communication."
      icon={MessagesSquare}
      emptyTitle="Your inbox is clear"
      emptyDescription="New client and internal conversations will appear here."
      primaryAction="Back to dashboard"
    />
  );
}
