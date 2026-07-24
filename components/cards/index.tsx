import type { LucideIcon } from "lucide-react";
import { ArrowRight, Clock3, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export const DashboardCard = Card;
export function MetricCard({
  label,
  value,
  icon: Icon,
  detail,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  detail?: string;
}) {
  return (
    <Card className="p-5 transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]">
      <div className="text-muted-foreground flex items-center justify-between text-sm">
        <span>{label}</span>
        <Icon className="size-4" />
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-[-0.04em]">{value}</p>
      {detail && <p className="text-muted-foreground mt-1 text-xs">{detail}</p>}
    </Card>
  );
}
export const StatisticCard = MetricCard;
export function RecentActivityCard({
  title,
  detail,
  time,
}: {
  title: string;
  detail: string;
  time: string;
}) {
  return (
    <Card className="flex items-start gap-3 p-4">
      <span className="bg-primary mt-1 size-2 rounded-full" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-muted-foreground mt-1 text-xs">{detail}</p>
      </div>
      <span className="text-muted-foreground text-[10px]">{time}</span>
    </Card>
  );
}
export function QuickActionCard({
  title,
  description,
  icon: Icon,
  onClick,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group bg-card hover:border-primary/40 flex w-full items-center gap-4 rounded-xl border p-4 text-left shadow-[var(--shadow-sm)]"
    >
      <span className="bg-secondary flex size-10 items-center justify-center rounded-lg">
        <Icon className="size-5" />
      </span>
      <span className="flex-1">
        <span className="block text-sm font-semibold">{title}</span>
        <span className="text-muted-foreground mt-0.5 block text-xs">{description}</span>
      </span>
      <ArrowRight className="text-muted-foreground size-4 transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}
export function DeadlineCard({
  title,
  date,
  overdue,
}: {
  title: string;
  date: string;
  overdue?: boolean;
}) {
  return (
    <Card
      className={cn(
        "flex items-center gap-3 p-4",
        overdue && "border-destructive/30 bg-destructive-soft",
      )}
    >
      <Clock3 className={cn("size-5", overdue ? "text-destructive" : "text-muted-foreground")} />
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-muted-foreground text-xs">{date}</p>
      </div>
    </Card>
  );
}
export function AttentionCard({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: string;
}) {
  return (
    <Card className="border-warning/30 bg-warning-soft p-4">
      <div className="flex gap-3">
        <TriangleAlert className="text-warning size-5 shrink-0" />
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-muted-foreground mt-1 text-xs leading-5">{description}</p>
          {action && (
            <Button variant="outline" size="sm" className="mt-3">
              {action}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
export function ProgressCard({
  title,
  value,
  detail,
}: {
  title: string;
  value: number;
  detail?: string;
}) {
  return (
    <Card className="p-5">
      <Progress value={value} label={title} />
      {detail && <p className="text-muted-foreground mt-3 text-xs">{detail}</p>}
    </Card>
  );
}
