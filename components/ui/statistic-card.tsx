import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card } from "./card";
import { cn } from "@/lib/utils";

export function StatisticCard({
  label,
  value,
  change,
  trend = "up",
  icon: Icon,
  detail,
}: {
  label: string;
  value: string;
  change?: string;
  trend?: "up" | "down" | "neutral";
  icon: LucideIcon;
  detail?: string;
}) {
  const TrendIcon = trend === "down" ? ArrowDownRight : ArrowUpRight;
  return (
    <Card className="p-5 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]">
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-sm font-medium">{label}</p>
        <span className="bg-secondary text-secondary-foreground flex size-8 items-center justify-center rounded-lg">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-[-0.04em]">{value}</p>
      <div className="mt-2 flex items-center gap-2 text-xs">
        {change && (
          <span
            className={cn(
              "flex items-center font-semibold",
              trend === "up"
                ? "text-success"
                : trend === "down"
                  ? "text-destructive"
                  : "text-muted-foreground",
            )}
          >
            {trend !== "neutral" && <TrendIcon className="mr-0.5 size-3" />}
            {change}
          </span>
        )}
        {detail && <span className="text-muted-foreground">{detail}</span>}
      </div>
    </Card>
  );
}
