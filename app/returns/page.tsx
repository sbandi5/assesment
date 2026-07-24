import { FileStack } from "lucide-react";
import { PlaceholderPage } from "@/features/shared/components/placeholder-page";
export default function ReturnsPage() {
  return (
    <PlaceholderPage
      title="Returns"
      description="Prepare, review, and track tax returns from one workspace."
      icon={FileStack}
      emptyTitle="No returns in this view"
      emptyDescription="Return workflows will appear here when their assessment challenge is implemented."
      primaryAction="Create return"
    />
  );
}
