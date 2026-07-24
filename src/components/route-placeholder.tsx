import { PageLayout } from "@/components/layout/page-layout";

export function RoutePlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <PageLayout title={title} description={description}>
      <section
        className="border-border bg-card text-muted-foreground rounded-xl border border-dashed p-8 text-sm"
        aria-label={`${title} placeholder`}
      >
        This route is ready for a future feature module.
      </section>
    </PageLayout>
  );
}
