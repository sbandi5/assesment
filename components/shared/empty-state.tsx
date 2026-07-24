import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: string;
}) {
  return (
    <div className="bg-muted/20 flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed px-6 text-center">
      <div className="bg-secondary mb-4 rounded-full p-3">
        <Icon className="text-primary size-5" />
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="text-muted-foreground mt-1 max-w-sm text-sm">{description}</p>
      {action && (
        <Button variant="outline" size="sm" className="mt-4">
          {action}
        </Button>
      )}
    </div>
  );
}
