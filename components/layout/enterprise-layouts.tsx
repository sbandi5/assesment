import * as React from "react";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";

export const PageContainer = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("mx-auto w-full max-w-[1480px] px-4 py-6 sm:px-6 lg:px-8", className)}
    {...props}
  />
);
export const PageSection = ({ className, ...props }: React.HTMLAttributes<HTMLElement>) => (
  <section className={cn("space-y-4", className)} {...props} />
);
export const ContentCard = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("bg-card rounded-xl border p-5 shadow-[var(--shadow-sm)]", className)}
    {...props}
  />
);
export const SplitLayout = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,380px)]", className)}
    {...props}
  />
);
export const SidebarPanel = ({ className, ...props }: React.HTMLAttributes<HTMLElement>) => (
  <aside className={cn("bg-card rounded-xl border p-4", className)} {...props} />
);
export const DetailPanel = ({ className, ...props }: React.HTMLAttributes<HTMLElement>) => (
  <section className={cn("bg-card min-w-0 rounded-xl border p-5", className)} {...props} />
);
export const ResizablePanel = ({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "bg-card relative min-w-64 resize-x overflow-auto rounded-xl border p-5",
      className,
    )}
    {...props}
  >
    {children}
    <GripVertical className="text-muted-foreground pointer-events-none absolute right-1 bottom-2 size-4" />
  </div>
);
export const StickyToolbar = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "bg-background/95 sticky top-16 z-20 flex flex-wrap items-center gap-2 border-b px-4 py-3 backdrop-blur",
      className,
    )}
    {...props}
  />
);
export const BreadcrumbBar = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "bg-card text-muted-foreground flex min-h-10 items-center border-b px-4 text-xs",
      className,
    )}
    {...props}
  />
);
