import { ChartNoAxesCombined } from "lucide-react";
import { PlaceholderPage } from "@/features/shared/components/placeholder-page";
export default function ReportsPage() {
  return (
    <PlaceholderPage
      title="Reports"
      description="Firm-level operational visibility and workload insights."
      icon={ChartNoAxesCombined}
      emptyTitle="No reports configured"
      emptyDescription="Saved reports and role-appropriate insights will appear here."
      primaryAction="Create report"
    />
  );
}
