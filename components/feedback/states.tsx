import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  BellOff,
  FileQuestion,
  FileX2,
  ListX,
  LockKeyhole,
  MessageSquareOff,
  RefreshCw,
  SearchX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function ErrorCard({
  title = "Something went wrong",
  description,
  onRetry,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
}) {
  return (
    <Card className="border-destructive/30 bg-destructive-soft p-5">
      <div className="flex gap-3">
        <AlertTriangle className="text-destructive size-5 shrink-0" />
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="text-muted-foreground mt-1 text-xs leading-5">{description}</p>
          {onRetry && (
            <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>
              <RefreshCw className="size-3.5" />
              Retry
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
export function InlineError({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="text-destructive flex items-center gap-1.5 text-xs">
      <AlertTriangle className="size-3.5" />
      {children}
    </p>
  );
}
export function RetryPanel(props: React.ComponentProps<typeof ErrorCard>) {
  return <ErrorCard title="Unable to load content" {...props} />;
}
export function PermissionDenied({
  description = "You do not have permission to view this content.",
}: {
  description?: string;
}) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center text-center">
      <span className="bg-destructive-soft text-destructive mb-4 flex size-12 items-center justify-center rounded-full">
        <LockKeyhole className="size-5" />
      </span>
      <h3 className="font-semibold">Permission denied</h3>
      <p className="text-muted-foreground mt-1 max-w-sm text-sm">{description}</p>
    </div>
  );
}
function PresetEmpty({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center">
      <Icon className="text-muted-foreground mb-3 size-6" />
      <p className="text-sm font-semibold">{title}</p>
      <p className="text-muted-foreground mt-1 max-w-sm text-xs">{description}</p>
    </div>
  );
}
export const NoDocuments = () => (
  <PresetEmpty
    icon={FileX2}
    title="No documents"
    description="Documents added to this workspace will appear here."
  />
);
export const NoReturns = () => (
  <PresetEmpty
    icon={FileQuestion}
    title="No returns"
    description="There are no returns in the current view."
  />
);
export const NoTasks = () => (
  <PresetEmpty icon={ListX} title="No tasks" description="There are no outstanding tasks." />
);
export const NoNotifications = () => (
  <PresetEmpty icon={BellOff} title="No notifications" description="You are all caught up." />
);
export const NoMessages = () => (
  <PresetEmpty
    icon={MessageSquareOff}
    title="No messages"
    description="New conversations will appear here."
  />
);
export const NoSearchResults = () => (
  <PresetEmpty
    icon={SearchX}
    title="No search results"
    description="Try another term or remove a filter."
  />
);
