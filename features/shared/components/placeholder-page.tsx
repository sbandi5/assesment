import type { LucideIcon } from "lucide-react";
import { ArrowLeft, Filter, Search } from "lucide-react";
import Link from "next/link";
import { ContentSection, PageLayout, Toolbar } from "@/components/layout/page-layout";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PlaceholderPage({
  title,
  description,
  icon,
  emptyTitle,
  emptyDescription,
  primaryAction = "Back to dashboard",
  primaryHref = "/dashboard",
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  emptyTitle: string;
  emptyDescription: string;
  primaryAction?: string;
  primaryHref?: string;
}) {
  return (
    <PageLayout
      title={title}
      description={description}
      actions={
        <Link
          href={primaryHref}
          className="bg-primary text-primary-foreground inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold hover:brightness-95"
        >
          <ArrowLeft className="size-4" />
          {primaryAction}
        </Link>
      }
      toolbar={
        <Toolbar>
          <div className="relative min-w-0 flex-1 sm:max-w-sm">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              className="pl-9"
              placeholder={`Search ${title.toLowerCase()}...`}
              aria-label={`Search ${title}`}
            />
          </div>
          <Button variant="outline">
            <Filter className="size-4" />
            Filters
          </Button>
          <div className="text-muted-foreground ml-auto text-xs">Showing mock workspace data</div>
        </Toolbar>
      }
    >
      <ContentSection
        title={`All ${title.toLowerCase()}`}
        description="This reusable page frame is ready for future challenge-specific workflows."
      >
        <EmptyState
          icon={icon}
          title={emptyTitle}
          description={emptyDescription}
          action={primaryAction}
        />
      </ContentSection>
    </PageLayout>
  );
}
