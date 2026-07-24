import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock3,
  FileCheck2,
  Inbox,
  ListFilter,
  MessageSquare,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { ContentContainer } from "@/components/layout/content-container";
import { PageHeader } from "@/components/layout/page-header";
import { ProgressIndicator } from "@/components/shared/progress-indicator";
import { SectionCard } from "@/components/shared/section-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { aiSuggestions, returns, tasks } from "@/features/shared/api/mock-data";
import { formatCurrency, formatDate } from "@/lib/utils";

const urgentTasks = tasks.slice().sort((a, b) => {
  const score = { critical: 4, high: 3, medium: 2, low: 1 };
  return (
    score[b.priority] - score[a.priority] ||
    new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  );
});

export function DashboardOverview() {
  const readyCount = returns.filter((item) => item.status === "ready_for_review").length;
  const clientBlocks = returns.filter(
    (item) => item.status === "client_action" || item.status === "documents_pending",
  ).length;
  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow="Friday, July 24"
        title="Good morning, Maya"
        description="Here’s the work that needs your attention today."
        actions={
          <>
            <Button variant="outline">
              <ListFilter className="size-4" />
              Customize
            </Button>
            <Button>
              <FileCheck2 className="size-4" />
              New return
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={TriangleAlert}
          label="Needs attention"
          value="4"
          detail="2 due in 48 hours"
          tone="warning"
        />
        <MetricCard
          icon={FileCheck2}
          label="Ready for review"
          value={String(readyCount)}
          detail="Across your workload"
          tone="info"
        />
        <MetricCard
          icon={Inbox}
          label="Waiting on clients"
          value={String(clientBlocks)}
          detail="Oldest: 4 days"
        />
        <MetricCard
          icon={CheckCircle2}
          label="Completed this week"
          value="7"
          detail="Up 3 from last week"
          tone="success"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(330px,.72fr)]">
        <SectionCard
          title="Priority work"
          description="Ranked by urgency, deadline, and blockers"
          action={
            <Button variant="ghost" size="sm">
              View all <ArrowRight className="size-3.5" />
            </Button>
          }
          contentClassName="p-0"
        >
          <div className="divide-y">
            {urgentTasks.map((task, index) => {
              const taxReturn = returns.find((item) => item.id === task.returnId)!;
              return (
                <button
                  key={task.id}
                  className="group hover:bg-muted/40 flex w-full items-start gap-3 px-5 py-4 text-left transition-colors"
                >
                  <span className="bg-muted text-muted-foreground mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{task.title}</span>
                      {task.priority === "critical" && (
                        <Badge variant="destructive">Critical</Badge>
                      )}
                    </span>
                    <span className="text-muted-foreground mt-1 block text-sm">
                      {taxReturn.clientName} · {taxReturn.type}
                    </span>
                    <span className="text-muted-foreground mt-2 flex items-center gap-1.5 text-xs font-medium">
                      <Clock3 className="size-3.5" />
                      Due {formatDate(task.dueDate)}
                    </span>
                  </span>
                  <StatusBadge status={task.status} />
                  <ArrowRight className="text-muted-foreground mt-1 size-4 opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard
          title="AI review queue"
          description="Suggestions that need professional judgment"
          action={
            <span className="bg-accent flex size-8 items-center justify-center rounded-lg">
              <Sparkles className="text-primary size-4" />
            </span>
          }
        >
          <div className="space-y-4">
            {aiSuggestions.map((suggestion) => (
              <button
                key={suggestion.id}
                className="bg-background hover:border-primary/40 w-full rounded-xl border p-4 text-left transition-colors"
              >
                <div className="flex items-center justify-between gap-3">
                  <Badge variant={suggestion.confidence > 0.9 ? "success" : "info"}>
                    {Math.round(suggestion.confidence * 100)}% confidence
                  </Badge>
                  <span className="text-success text-xs font-semibold">
                    {formatCurrency(suggestion.impact)} impact
                  </span>
                </div>
                <p className="mt-3 text-sm font-semibold">{suggestion.title}</p>
                <p className="text-muted-foreground mt-1 line-clamp-2 text-xs leading-5">
                  {suggestion.summary}
                </p>
                <span className="text-primary mt-3 flex items-center gap-1 text-xs font-semibold">
                  Review evidence <ArrowRight className="size-3" />
                </span>
              </button>
            ))}
            <div className="bg-accent/60 text-accent-foreground flex items-center gap-2 rounded-lg p-3 text-xs">
              <Bot className="size-4 shrink-0" />
              <span>AI suggestions are never applied without your approval.</span>
            </div>
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Active returns"
        description="A focused view of your assigned workload"
        action={
          <Button variant="outline" size="sm">
            All returns <ArrowRight className="size-3.5" />
          </Button>
        }
        contentClassName="p-0"
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Progress</TableHead>
              <TableHead>Open items</TableHead>
              <TableHead>Due</TableHead>
              <TableHead className="text-right">Est. outcome</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {returns.map((taxReturn) => (
              <TableRow key={taxReturn.id} className="cursor-pointer">
                <TableCell>
                  <div className="font-semibold">{taxReturn.clientName}</div>
                  <div className="text-muted-foreground mt-0.5 text-xs">
                    {taxReturn.taxYear} {taxReturn.type}
                  </div>
                </TableCell>
                <TableCell>
                  <StatusBadge status={taxReturn.status} />
                </TableCell>
                <TableCell className="min-w-40">
                  <ProgressIndicator value={taxReturn.progress} />
                </TableCell>
                <TableCell>
                  <span className={taxReturn.openItems ? "font-semibold" : "text-muted-foreground"}>
                    {taxReturn.openItems}
                  </span>
                </TableCell>
                <TableCell className="whitespace-nowrap">{formatDate(taxReturn.dueDate)}</TableCell>
                <TableCell className="text-right font-semibold">
                  {taxReturn.potentialRefund ? formatCurrency(taxReturn.potentialRefund) : "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </SectionCard>

      <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <div className="bg-info-soft flex size-10 shrink-0 items-center justify-center rounded-xl">
          <MessageSquare className="text-info size-5" />
        </div>
        <div className="flex-1">
          <p className="font-semibold">4 conversations need a response</p>
          <p className="text-muted-foreground mt-0.5 text-sm">
            Two client questions and two internal review notes are waiting.
          </p>
        </div>
        <Button variant="outline">
          Open messages <ArrowRight className="size-4" />
        </Button>
      </Card>
    </ContentContainer>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  detail,
  tone,
}: {
  icon: typeof Inbox;
  label: string;
  value: string;
  detail: string;
  tone?: "warning" | "success" | "info";
}) {
  const toneClass =
    tone === "warning"
      ? "bg-warning-soft text-warning"
      : tone === "success"
        ? "bg-success-soft text-success"
        : tone === "info"
          ? "bg-info-soft text-info"
          : "bg-secondary text-secondary-foreground";
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-muted-foreground text-sm font-medium">{label}</span>
        <span className={`flex size-8 items-center justify-center rounded-lg ${toneClass}`}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-[-0.04em]">{value}</p>
      <p className="text-muted-foreground mt-1 text-xs">{detail}</p>
    </Card>
  );
}
