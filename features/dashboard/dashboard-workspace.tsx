"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Bot,
  CheckCircle2,
  CircleDotDashed,
  ClipboardCheck,
  FileCheck2,
  FilePlus2,
  FileText,
  FolderClock,
  Sparkles,
  Upload,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DeadlineCard, MetricCard, QuickActionCard, RecentActivityCard } from "@/components/cards";
import { BarChartPlaceholder } from "@/components/charts";
import { DashboardSkeleton } from "@/components/feedback/skeletons";
import { NoDocuments, NoTasks } from "@/components/feedback/states";
import { ContentContainer } from "@/components/layout/content-container";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const metrics = [
  {
    label: "Active returns",
    value: "28",
    detail: "6 awaiting client input",
    icon: FolderClock,
  },
  {
    label: "Pending AI reviews",
    value: "12",
    detail: "4 high-priority reviews",
    icon: Sparkles,
  },
  {
    label: "Completed returns",
    value: "84",
    detail: "18 completed this month",
    icon: FileCheck2,
  },
  {
    label: "Open tasks",
    value: "19",
    detail: "3 due within 48 hours",
    icon: ClipboardCheck,
  },
] as const;

const returnStatuses = [
  { label: "Intake", value: 14, color: "bg-info" },
  { label: "In preparation", value: 28, color: "bg-primary" },
  { label: "In review", value: 12, color: "bg-warning" },
  { label: "Completed", value: 46, color: "bg-success" },
] as const;

const confidenceDistribution = [
  { label: "90–100%", value: 42, tone: "bg-success" },
  { label: "75–89%", value: 31, tone: "bg-primary" },
  { label: "60–74%", value: 18, tone: "bg-warning" },
  { label: "Below 60%", value: 9, tone: "bg-destructive" },
] as const;

const activity = [
  {
    title: "AI review completed",
    detail: "Form W-2 · Bennett Household · 96% confidence",
    time: "8m",
  },
  {
    title: "Document uploaded",
    detail: "2025 Consolidated 1099 · Hartwell Design",
    time: "24m",
  },
  {
    title: "Return moved to review",
    detail: "2025 Individual Return · Maya Chen",
    time: "1h",
  },
] as const;

const deadlines = [
  { title: "Maya Chen · individual return", date: "Due tomorrow · 4 tasks remaining" },
  { title: "Hartwell Design · partnership", date: "Due Aug 2 · waiting on K-1" },
  { title: "Bennett Household · extension", date: "Due Aug 8 · review scheduled" },
] as const;

const initialTasks = [
  { id: "task-1", title: "Review W-2 wage variance", client: "Bennett Household", due: "Today" },
  { id: "task-2", title: "Confirm estimated payments", client: "Maya Chen", due: "Tomorrow" },
  { id: "task-3", title: "Request missing K-1", client: "Hartwell Design", due: "Aug 1" },
] as const;

const documents = [
  { name: "2025 Consolidated 1099.pdf", client: "Hartwell Design", status: "Processing" },
  { name: "W-2 · Northwind Systems.pdf", client: "Bennett Household", status: "Ready" },
  { name: "Q2 estimated payments.pdf", client: "Maya Chen", status: "Reviewed" },
] as const;

function SectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 className="font-semibold tracking-[-0.015em]">{title}</h2>
        <p className="text-muted-foreground mt-1 text-xs">{description}</p>
      </div>
      {action}
    </div>
  );
}

function ReturnStatusChart() {
  const total = returnStatuses.reduce((sum, status) => sum + status.value, 0);
  return (
    <Card className="h-full">
      <CardHeader className="flex-row items-start justify-between">
        <div>
          <CardTitle>Returns by status</CardTitle>
          <CardDescription>Current workload across filing stages</CardDescription>
        </div>
        <Badge variant="secondary">100 total</Badge>
      </CardHeader>
      <CardContent>
        <div className="mb-5 flex h-3 overflow-hidden rounded-full" aria-label="Returns by status">
          {returnStatuses.map((status) => (
            <span
              key={status.label}
              className={status.color}
              style={{ width: `${(status.value / total) * 100}%` }}
              title={`${status.label}: ${status.value}`}
            />
          ))}
        </div>
        <BarChartPlaceholder
          values={returnStatuses.map((status) => status.value)}
          labels={returnStatuses.map((status) => status.label)}
          className="h-44 border-0 p-0 shadow-none"
        />
        <div className="mt-5 grid grid-cols-2 gap-3">
          {returnStatuses.map((status) => (
            <div key={status.label} className="flex items-center gap-2 text-xs">
              <span className={cn("size-2 rounded-full", status.color)} />
              <span className="text-muted-foreground flex-1">{status.label}</span>
              <span className="font-semibold tabular-nums">{status.value}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function ConfidenceChart() {
  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>AI confidence distribution</CardTitle>
            <CardDescription>Confidence across 146 extracted fields</CardDescription>
          </div>
          <span className="bg-success-soft text-success flex size-9 items-center justify-center rounded-lg">
            <Bot className="size-4" />
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {confidenceDistribution.map((bucket) => (
          <div key={bucket.label}>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium">{bucket.label}</span>
              <span className="text-muted-foreground tabular-nums">{bucket.value}%</span>
            </div>
            <div className="bg-muted h-2.5 overflow-hidden rounded-full">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${bucket.value}%` }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className={cn("h-full rounded-full", bucket.tone)}
              />
            </div>
          </div>
        ))}
        <div className="bg-accent/45 flex items-center gap-3 rounded-lg p-3">
          <CheckCircle2 className="text-success size-5 shrink-0" />
          <p className="text-muted-foreground text-xs leading-5">
            <span className="text-foreground font-semibold">73% of fields</span> exceed the
            automatic-review confidence threshold.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardWorkspace() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => setLoading(false), 550);
    return () => window.clearTimeout(timeout);
  }, []);

  const runQuickAction = (label: string, href: string) => {
    setAnnouncement(`Opening ${label.toLowerCase()}.`);
    router.push(href);
  };

  const refreshDashboard = () => {
    setLoading(true);
    window.setTimeout(() => setLoading(false), 550);
  };

  return (
    <ContentContainer className="max-w-[1540px] space-y-7">
      <PageHeader
        eyebrow="Tax operations"
        title="Good morning, Alex"
        description="A focused view of returns, AI review quality, and work requiring attention."
        actions={
          <Button variant="outline" onClick={refreshDashboard}>
            <CircleDotDashed className="size-4" />
            Refresh
          </Button>
        }
      />

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <DashboardSkeleton />
            <div className="grid gap-6 xl:grid-cols-2">
              <div className="bg-muted h-80 animate-pulse rounded-xl" />
              <div className="bg-muted h-80 animate-pulse rounded-xl" />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-7"
          >
            <section aria-labelledby="metrics-title">
              <h2 id="metrics-title" className="sr-only">
                Dashboard metrics
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {metrics.map((metric) => (
                  <MetricCard key={metric.label} {...metric} />
                ))}
              </div>
            </section>

            <section className="space-y-4" aria-labelledby="quick-actions-title">
              <SectionHeading
                title="Quick actions"
                description="Start the most common workflows without leaving your dashboard."
              />
              <h2 id="quick-actions-title" className="sr-only">
                Quick actions
              </h2>
              <div className="grid gap-3 md:grid-cols-3">
                <QuickActionCard
                  title="Upload document"
                  description="Add source files to a client workspace"
                  icon={Upload}
                  onClick={() => runQuickAction("Upload document", "/documents")}
                />
                <QuickActionCard
                  title="New client"
                  description="Create a client workspace"
                  icon={Users}
                  onClick={() => runQuickAction("New client", "/clients")}
                />
                <QuickActionCard
                  title="Start return"
                  description="Open a new return engagement"
                  icon={FilePlus2}
                  onClick={() => runQuickAction("Start return", "/returns")}
                />
              </div>
            </section>

            <section className="grid gap-6 xl:grid-cols-2" aria-label="Dashboard charts">
              <ReturnStatusChart />
              <ConfidenceChart />
            </section>

            <section className="grid items-start gap-6 xl:grid-cols-12">
              <Card className="xl:col-span-5">
                <CardHeader className="flex-row items-start justify-between">
                  <div>
                    <CardTitle>Recent activity</CardTitle>
                    <CardDescription>Latest updates across your workspace</CardDescription>
                  </div>
                  <Button variant="ghost" size="sm">
                    View all <ArrowUpRight className="size-3.5" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-2">
                  {activity.map((item) => (
                    <RecentActivityCard key={item.title} {...item} />
                  ))}
                </CardContent>
              </Card>

              <Card className="xl:col-span-4">
                <CardHeader>
                  <CardTitle>Upcoming deadlines</CardTitle>
                  <CardDescription>Prioritized by filing date and readiness</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {deadlines.map((deadline) => (
                    <DeadlineCard key={deadline.title} {...deadline} />
                  ))}
                </CardContent>
              </Card>

              <Card className="xl:col-span-3">
                <CardHeader>
                  <CardTitle>Review progress</CardTitle>
                  <CardDescription>This week’s completion target</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <Progress value={68} label="Returns reviewed" />
                  <Progress value={82} label="Documents classified" />
                  <Progress value={74} label="AI suggestions resolved" />
                  <div className="bg-secondary rounded-lg p-3 text-xs">
                    <p className="font-semibold">18 reviews completed</p>
                    <p className="text-muted-foreground mt-1">
                      6 remaining to reach this week’s goal
                    </p>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section className="grid items-start gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader className="flex-row items-start justify-between">
                  <div>
                    <CardTitle>Assigned tasks</CardTitle>
                    <CardDescription>Work currently assigned to you</CardDescription>
                  </div>
                  <Badge variant="warning">
                    {initialTasks.length - completedTasks.length} open
                  </Badge>
                </CardHeader>
                <CardContent>
                  {initialTasks.length === 0 ? (
                    <NoTasks />
                  ) : (
                    <div className="divide-y">
                      {initialTasks.map((task) => {
                        const complete = completedTasks.includes(task.id);
                        return (
                          <label
                            key={task.id}
                            className="hover:bg-muted/50 flex cursor-pointer items-start gap-3 rounded-lg px-2 py-3 transition-colors"
                          >
                            <input
                              type="checkbox"
                              checked={complete}
                              onChange={() =>
                                setCompletedTasks((current) =>
                                  complete
                                    ? current.filter((id) => id !== task.id)
                                    : [...current, task.id],
                                )
                              }
                              className="accent-primary mt-0.5 size-4"
                            />
                            <span className="min-w-0 flex-1">
                              <span
                                className={cn(
                                  "block text-sm font-medium",
                                  complete && "line-through",
                                )}
                              >
                                {task.title}
                              </span>
                              <span className="text-muted-foreground mt-1 block text-xs">
                                {task.client}
                              </span>
                            </span>
                            <Badge variant={task.due === "Today" ? "warning" : "outline"}>
                              {task.due}
                            </Badge>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex-row items-start justify-between">
                  <div>
                    <CardTitle>Recent documents</CardTitle>
                    <CardDescription>New and recently reviewed client files</CardDescription>
                  </div>
                  <Button variant="ghost" size="sm">
                    Browse <ArrowUpRight className="size-3.5" />
                  </Button>
                </CardHeader>
                <CardContent>
                  {documents.length === 0 ? (
                    <NoDocuments />
                  ) : (
                    <div className="space-y-2">
                      {documents.map((document) => (
                        <button
                          key={document.name}
                          className="hover:bg-muted/60 flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors"
                        >
                          <span className="bg-secondary text-secondary-foreground flex size-10 items-center justify-center rounded-lg">
                            <FileText className="size-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">
                              {document.name}
                            </span>
                            <span className="text-muted-foreground mt-0.5 block text-xs">
                              {document.client}
                            </span>
                          </span>
                          <Badge
                            variant={
                              document.status === "Ready"
                                ? "success"
                                : document.status === "Processing"
                                  ? "info"
                                  : "secondary"
                            }
                          >
                            {document.status}
                          </Badge>
                        </button>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {announcement ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            role="status"
            aria-live="polite"
            className="bg-foreground text-background fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-lg px-4 py-3 text-sm shadow-xl"
          >
            <CheckCircle2 className="size-4" />
            {announcement}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </ContentContainer>
  );
}
