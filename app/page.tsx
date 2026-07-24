import { Gauge } from "lucide-react";
import { PlaceholderPage } from "@/features/shared/components/placeholder-page";

export default function DashboardPage() {
  return (
    <PlaceholderPage
      title="Dashboard"
      description="A role-aware workspace for today’s tax operations."
      icon={Gauge}
      emptyTitle="Your workspace is ready"
      emptyDescription="Dashboard workflows will be introduced with the assigned assessment challenge."
      primaryAction="Customize dashboard"
    />
  );
}
