import { Settings } from "lucide-react";
import { PlaceholderPage } from "@/features/shared/components/placeholder-page";
export default function SettingsPage() {
  return (
    <PlaceholderPage
      title="Settings"
      description="Manage workspace preferences and product defaults."
      icon={Settings}
      emptyTitle="Choose a settings category"
      emptyDescription="Workspace, team, notification, and appearance settings will live here."
      primaryAction="Workspace settings"
    />
  );
}
