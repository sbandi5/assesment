import { ContentContainer } from "@/components/layout/content-container";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { SearchExperience } from "@/features/search/search-experience";

export default function SearchPage() {
  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow="Workspace intelligence"
        title="Search"
        description="Find clients, returns, documents, tasks, messages, and AI recommendations."
      />
      <Card className="overflow-hidden">
        <SearchExperience />
      </Card>
    </ContentContainer>
  );
}
