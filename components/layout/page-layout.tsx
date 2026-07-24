import { ContentContainer } from "./content-container";
import { PageHeader } from "./page-header";
import { cn } from "@/lib/utils";

export function PageLayout({
  title,
  description,
  eyebrow,
  actions,
  toolbar,
  children,
  className,
}: {
  title: string;
  description: string;
  eyebrow?: string;
  actions?: React.ReactNode;
  toolbar?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <ContentContainer className={cn("space-y-6", className)}>
      <PageHeader eyebrow={eyebrow} title={title} description={description} actions={actions} />
      {toolbar}
      {children}
    </ContentContainer>
  );
}

export function Toolbar({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-card flex flex-col gap-3 rounded-xl border p-3 shadow-[var(--shadow-sm)] sm:flex-row sm:items-center">
      {children}
    </div>
  );
}

export function ContentSection({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("bg-card rounded-xl border shadow-[var(--shadow-sm)]", className)}>
      <div className="flex items-start justify-between gap-4 border-b px-5 py-4">
        <div>
          <h2 className="font-semibold tracking-[-0.015em]">{title}</h2>
          {description && <p className="text-muted-foreground mt-1 text-xs">{description}</p>}
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}
