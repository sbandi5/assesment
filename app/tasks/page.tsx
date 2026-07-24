import { ListChecks } from "lucide-react";
import { PlaceholderPage } from "@/features/shared/components/placeholder-page";
export default function TasksPage() {
  return (
    <PlaceholderPage
      title="Tasks"
      description="Coordinate ownership, deadlines, and next actions."
      icon={ListChecks}
      emptyTitle="No open tasks"
      emptyDescription="Tasks assigned to this workspace will appear here."
      primaryAction="Create task"
    />
  );
}
