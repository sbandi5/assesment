import { Badge } from "@/components/ui/badge";
import type { ReturnStatus, TaskStatus } from "@/types/domain";

const labels: Record<ReturnStatus | TaskStatus, string> = {
  intake: "Intake",
  documents_pending: "Waiting on docs",
  in_preparation: "In preparation",
  client_action: "Client action",
  ready_for_review: "Ready for review",
  filed: "Filed",
  open: "Open",
  in_progress: "In progress",
  blocked: "Blocked",
  complete: "Complete",
};

export function StatusBadge({ status }: { status: ReturnStatus | TaskStatus }) {
  const variant =
    status === "blocked" || status === "client_action"
      ? "warning"
      : status === "filed" || status === "complete"
        ? "success"
        : status === "ready_for_review"
          ? "info"
          : "secondary";
  return <Badge variant={variant}>{labels[status]}</Badge>;
}
