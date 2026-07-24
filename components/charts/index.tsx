import { cn } from "@/lib/utils";

export function BarChartPlaceholder({
  values,
  labels,
  className,
}: {
  values: number[];
  labels?: string[];
  className?: string;
}) {
  const max = Math.max(...values, 1);
  return (
    <div
      className={cn("bg-card flex h-48 items-end gap-2 rounded-xl border p-4", className)}
      role="img"
      aria-label="Bar chart"
    >
      {values.map((value, index) => (
        <div key={index} className="flex min-w-0 flex-1 flex-col items-center gap-2">
          <div
            className="bg-primary/80 w-full rounded-t"
            style={{ height: `${(value / max) * 140}px` }}
          />
          <span className="text-muted-foreground max-w-full truncate text-[10px]">
            {labels?.[index] ?? index + 1}
          </span>
        </div>
      ))}
    </div>
  );
}
export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  const max = Math.max(...values, 1);
  return (
    <div
      className={cn("flex h-10 items-end gap-0.5", className)}
      role="img"
      aria-label="Trend sparkline"
    >
      {values.map((value, index) => (
        <span
          key={index}
          className="bg-primary/70 flex-1 rounded-sm"
          style={{ height: `${Math.max(10, (value / max) * 100)}%` }}
        />
      ))}
    </div>
  );
}
