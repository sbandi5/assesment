import { Check, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

export function ActivityTimeline({
  items,
}: {
  items: { id: string; title: string; description?: string; time: string; complete?: boolean }[];
}) {
  return (
    <ol>
      {items.map((item, index) => (
        <li key={item.id} className="relative flex gap-3 pb-6 last:pb-0">
          {index < items.length - 1 && (
            <span className="bg-border absolute top-6 left-3 h-full w-px" />
          )}
          <span
            className={cn(
              "bg-card relative flex size-6 items-center justify-center rounded-full border",
              item.complete && "border-success bg-success text-white",
            )}
          >
            {item.complete ? (
              <Check className="size-3.5" />
            ) : (
              <Circle className="size-2 fill-current" />
            )}
          </span>
          <div>
            <p className="text-sm font-semibold">{item.title}</p>
            {item.description && (
              <p className="text-muted-foreground mt-1 text-xs">{item.description}</p>
            )}
            <p className="text-muted-foreground mt-1 text-[10px]">{item.time}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
