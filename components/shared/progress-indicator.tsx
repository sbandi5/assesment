import { cn } from "@/lib/utils";

export function ProgressIndicator({
  value,
  className,
  showLabel = true,
}: {
  value: number;
  className?: string;
  showLabel?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        className="bg-muted h-1.5 flex-1 overflow-hidden rounded-full"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="bg-primary h-full rounded-full transition-[width]"
          style={{ width: `${value}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-muted-foreground w-9 text-right text-xs font-semibold tabular-nums">
          {value}%
        </span>
      )}
    </div>
  );
}
