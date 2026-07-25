import { ContentContainer } from "@/components/layout/content-container";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { NotificationExperience } from "@/features/notifications/notification-experience";

export default function NotificationsPage() {
  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow="Workspace updates"
        title="Notifications"
        description="Review activity, deadlines, messages, and AI-assisted workflow updates."
      />
      <Card className="min-h-[620px] overflow-hidden">
        <NotificationExperience />
      </Card>
    </ContentContainer>
  );
}
