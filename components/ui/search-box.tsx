import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function SearchBox({
  className,
  value,
  onClear,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { onClear?: () => void }) {
  return (
    <div className={cn("relative", className)}>
      <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
      <input
        value={value}
        className="bg-card placeholder:text-muted-foreground/70 focus:border-ring focus:ring-ring/15 h-10 w-full rounded-lg border pr-9 pl-9 text-sm shadow-[var(--shadow-sm)] outline-none focus:ring-3"
        {...props}
      />
      {value && onClear && (
        <button
          type="button"
          onClick={onClear}
          className="text-muted-foreground hover:bg-muted absolute top-1/2 right-2 -translate-y-1/2 rounded p-1"
          aria-label="Clear search"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
