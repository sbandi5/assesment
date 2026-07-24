import { CalendarClock, Check, Circle, UserRound } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export interface WorkflowStep {
  id: string;
  label: string;
  description?: string;
  status: "complete" | "current" | "upcoming" | "blocked";
}
export function WorkflowTimeline({ steps }: { steps: WorkflowStep[] }) {
  return (
    <div>
      {steps.map((step, index) => (
        <div key={step.id} className="relative flex gap-3 pb-6 last:pb-0">
          {index < steps.length - 1 && (
            <span className="bg-border absolute top-6 left-3 h-full w-px" />
          )}
          <span
            className={cn(
              "bg-card relative flex size-6 items-center justify-center rounded-full border",
              step.status === "complete" && "border-success bg-success text-white",
              step.status === "current" && "border-primary ring-primary/10 ring-4",
            )}
          >
            {step.status === "complete" ? (
              <Check className="size-3.5" />
            ) : (
              <Circle className="size-2 fill-current" />
            )}
          </span>
          <div>
            <p className="text-sm font-semibold">{step.label}</p>
            {step.description && (
              <p className="text-muted-foreground mt-1 text-xs">{step.description}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
export const ApprovalTimeline = WorkflowTimeline;
export function StatusStepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-start">
      {steps.map((step, index) => (
        <li key={step} className="relative flex flex-1 flex-col items-center text-center">
          <span
            className={cn(
              "bg-card relative z-10 flex size-7 items-center justify-center rounded-full border text-xs font-semibold",
              index < current && "border-primary bg-primary text-primary-foreground",
              index === current && "border-primary ring-primary/10 ring-4",
            )}
          >
            {index < current ? <Check className="size-3.5" /> : index + 1}
          </span>
          {index < steps.length - 1 && (
            <span
              className={cn(
                "bg-border absolute top-3.5 left-1/2 h-px w-full",
                index < current && "bg-primary",
              )}
            />
          )}
          <span className="mt-2 text-xs font-medium">{step}</span>
        </li>
      ))}
    </ol>
  );
}
export function ProgressTracker({
  value,
  label,
  completed,
  total,
}: {
  value: number;
  label: string;
  completed?: number;
  total?: number;
}) {
  return (
    <div>
      <Progress value={value} label={label} />
      {completed !== undefined && total !== undefined && (
        <p className="text-muted-foreground mt-2 text-xs">
          {completed} of {total} complete
        </p>
      )}
    </div>
  );
}
export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: "low" | "medium" | "high" | "critical";
  dueDate?: string;
  assignee?: string;
}
export function TaskCard({ task }: { task: TaskItem }) {
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <input type="checkbox" className="mt-1" aria-label={`Complete ${task.title}`} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{task.title}</p>
          {task.description && (
            <p className="text-muted-foreground mt-1 text-xs">{task.description}</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <PriorityBadge priority={task.priority} />
            {task.dueDate && <DueDateChip date={task.dueDate} />}
            {task.assignee && (
              <span className="text-muted-foreground flex items-center gap-1 text-xs">
                <UserRound className="size-3" />
                {task.assignee}
              </span>
            )}
          </div>
        </div>
        <StatusBadge status={task.status} />
      </div>
    </Card>
  );
}
export function TaskList({ tasks }: { tasks: TaskItem[] }) {
  return (
    <div className="space-y-2">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} />
      ))}
    </div>
  );
}
export function AssignmentCard({
  name,
  initials,
  role,
  detail,
}: {
  name: string;
  initials: string;
  role: string;
  detail?: string;
}) {
  return (
    <Card className="flex items-center gap-3 p-4">
      <Avatar alt={name} fallback={initials} />
      <div>
        <p className="text-sm font-semibold">{name}</p>
        <p className="text-muted-foreground text-xs">
          {role}
          {detail && ` · ${detail}`}
        </p>
      </div>
    </Card>
  );
}
export function StatusBadge({ status }: { status: string }) {
  return <Badge variant="secondary">{status}</Badge>;
}
export function PriorityBadge({ priority }: { priority: TaskItem["priority"] }) {
  const variant =
    priority === "critical" ? "destructive" : priority === "high" ? "warning" : "secondary";
  return <Badge variant={variant}>{priority}</Badge>;
}
export function DueDateChip({ date }: { date: string }) {
  return (
    <Badge variant="outline">
      <CalendarClock className="mr-1 size-3" />
      {date}
    </Badge>
  );
}
