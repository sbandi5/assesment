import { ClipboardList } from "lucide-react";
import { PlaceholderPage } from "@/features/shared/components/placeholder-page";

export default function OnboardingPage() {
  return (
    <PlaceholderPage
      title="Onboarding"
      description="Guide clients through intake and document collection."
      icon={ClipboardList}
      emptyTitle="No onboarding sessions"
      emptyDescription="Future client intake sessions will appear in this workspace."
      primaryAction="Back to dashboard"
    />
  );
}
