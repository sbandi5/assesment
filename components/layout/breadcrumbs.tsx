import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items }: { items: string[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="text-muted-foreground hidden items-center gap-1.5 text-xs sm:flex"
    >
      {items.map((item, index) => (
        <span key={item} className="flex items-center gap-1.5">
          {index > 0 && <ChevronRight className="size-3" />}
          <span className={index === items.length - 1 ? "text-foreground font-medium" : ""}>
            {item}
          </span>
        </span>
      ))}
    </nav>
  );
}
