"use client";

import { Check, ChevronLeft, ChevronRight, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export function Wizard({
  step,
  steps,
  children,
  onNext,
  onBack,
}: {
  step: number;
  steps: string[];
  children: React.ReactNode;
  onNext?: () => void;
  onBack?: () => void;
}) {
  return (
    <div className="bg-card grid min-h-[520px] overflow-hidden rounded-xl border md:grid-cols-[240px_1fr]">
      <ProgressSidebar steps={steps} current={step} />
      <div className="flex min-w-0 flex-col">
        <div className="flex-1 p-6 md:p-8">{children}</div>
        <div className="flex justify-between border-t p-4">
          <Button variant="outline" onClick={onBack} disabled={step === 0}>
            <ChevronLeft className="size-4" />
            Back
          </Button>
          <Button onClick={onNext}>
            {step === steps.length - 1 ? "Finish" : "Continue"}
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
export function StepIndicator({ steps, current }: { steps: string[]; current: number }) {
  return (
    <div className="flex items-center gap-2" aria-label={`Step ${current + 1} of ${steps.length}`}>
      {steps.map((step, index) => (
        <span
          key={step}
          className={cn("bg-muted h-1.5 flex-1 rounded-full", index <= current && "bg-primary")}
        />
      ))}
    </div>
  );
}
export function ProgressSidebar({ steps, current }: { steps: string[]; current: number }) {
  return (
    <aside className="bg-muted/35 border-b p-5 md:border-r md:border-b-0">
      <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
        Setup progress
      </p>
      <div className="mt-5 space-y-4">
        {steps.map((step, index) => (
          <div
            key={step}
            className={cn(
              "flex items-center gap-3 text-sm",
              index > current && "text-muted-foreground",
            )}
          >
            <span
              className={cn(
                "bg-card flex size-6 items-center justify-center rounded-full border text-xs",
                index < current && "border-primary bg-primary text-primary-foreground",
                index === current && "border-primary ring-primary/10 ring-4",
              )}
            >
              {index < current ? <Check className="size-3.5" /> : index + 1}
            </span>
            {step}
          </div>
        ))}
      </div>
    </aside>
  );
}
export function Checklist({
  items,
}: {
  items: { id: string; label: string; complete: boolean }[];
}) {
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-3 rounded-lg border p-3">
          <span
            className={cn(
              "flex size-5 items-center justify-center rounded-full border",
              item.complete && "border-success bg-success text-white",
            )}
          >
            {item.complete ? <Check className="size-3" /> : <Circle className="size-2" />}
          </span>
          <span className={cn("text-sm", item.complete && "text-muted-foreground line-through")}>
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}
export function QuestionCard({
  number,
  title,
  description,
  children,
}: {
  number?: number;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="p-5">
      <div className="flex gap-3">
        {number && (
          <span className="bg-secondary flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
            {number}
          </span>
        )}
        <div className="flex-1">
          <h3 className="font-semibold">{title}</h3>
          {description && <p className="text-muted-foreground mt-1 text-sm">{description}</p>}
          <div className="mt-4">{children}</div>
        </div>
      </div>
    </Card>
  );
}
export function CompletionCard({
  title,
  description,
  progress = 100,
  action,
}: {
  title: string;
  description: string;
  progress?: number;
  action?: React.ReactNode;
}) {
  return (
    <Card className="p-6 text-center">
      <span className="bg-success-soft text-success mx-auto flex size-12 items-center justify-center rounded-full">
        <Check className="size-6" />
      </span>
      <h2 className="mt-4 text-xl font-semibold">{title}</h2>
      <p className="text-muted-foreground mx-auto mt-2 max-w-md text-sm">{description}</p>
      <Progress value={progress} className="mx-auto mt-5 max-w-sm" />
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}
