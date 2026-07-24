import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function LoadingState({
  label = "Loading",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "text-muted-foreground flex min-h-32 items-center justify-center gap-2 text-sm",
        className,
      )}
      role="status"
    >
      <LoaderCircle className="size-4 animate-spin" />
      <span>{label}</span>
      <span className="sr-only">Please wait</span>
    </div>
  );
}
