import { FolderOpen } from "lucide-react";
import { PlaceholderPage } from "@/features/shared/components/placeholder-page";
export default function DocumentsPage() {
  return (
    <PlaceholderPage
      title="Documents"
      description="A secure workspace for every source document."
      icon={FolderOpen}
      emptyTitle="No documents found"
      emptyDescription="Upload a document or adjust the current filters."
      primaryAction="Back to dashboard"
    />
  );
}
