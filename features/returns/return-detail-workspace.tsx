"use client";

import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  FileSearch,
  FileText,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ConfidenceBadge, EvidenceCard, RecommendationTimeline } from "@/components/ai";
import { NoDocuments, NoTasks } from "@/components/feedback";
import { CardSkeleton, DocumentSkeleton, TimelineSkeleton } from "@/components/feedback/skeletons";
import { ContentContainer } from "@/components/layout/content-container";
import { ContentSection } from "@/components/layout/page-layout";
import { StatusBadge } from "@/components/shared/status-badge";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TaskList, StatusStepper } from "@/components/workflow";
import {
  returnActivity,
  returnDocuments,
  returnFindings,
  returnTasks,
  type ReturnRecord,
  type ReturnWorkspaceStatus,
} from "./returns-data";

const statusMap: Record<ReturnWorkspaceStatus, Parameters<typeof StatusBadge>[0]["status"]> = {
  intake: "intake",
  in_preparation: "in_preparation",
  awaiting_review: "ready_for_review",
  ready_to_file: "ready_for_review",
  completed: "filed",
};

const workflowIndex: Record<ReturnWorkspaceStatus, number> = {
  intake: 0,
  in_preparation: 1,
  awaiting_review: 2,
  ready_to_file: 3,
  completed: 4,
};

export function ReturnDetailWorkspace({ taxReturn }: { taxReturn: ReturnRecord }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timeout = window.setTimeout(() => setLoading(false), 500);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <ContentContainer className="max-w-[1600px] space-y-5">
      <Button variant="ghost" size="sm" onClick={() => router.push("/returns")}>
        <ArrowLeft className="size-4" />
        All returns
      </Button>

      <header className="bg-card rounded-xl border p-5 shadow-[var(--shadow-sm)]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <Avatar
              alt={taxReturn.client}
              fallback={taxReturn.clientInitials}
              className="size-12 text-sm"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-2xl font-semibold tracking-[-0.03em]">
                  {taxReturn.client}
                </h1>
                <StatusBadge status={statusMap[taxReturn.status]} />
                {taxReturn.status === "awaiting_review" ? (
                  <Badge variant="info">Awaiting review</Badge>
                ) : null}
              </div>
              <p className="text-muted-foreground mt-1 text-sm">
                {taxReturn.id} · {taxReturn.taxYear} · {taxReturn.type}
              </p>
              <div className="text-muted-foreground mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                <span className="flex items-center gap-1.5">
                  <CalendarClock className="size-3.5" />
                  Due {taxReturn.dueDateLabel}
                </span>
                <span className="flex items-center gap-1.5">
                  <UserRound className="size-3.5" />
                  {taxReturn.preparer} · {taxReturn.reviewer}
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline">More actions</Button>
            <Button onClick={() => router.push("/review")}>
              <FileSearch className="size-4" />
              Open document review
            </Button>
          </div>
        </div>
      </header>

      <Tabs defaultValue="overview">
        <div className="overflow-x-auto">
          <TabsList className="min-w-max">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="findings">
              AI findings
              <Badge variant="warning" className="ml-2 px-1.5 py-0">
                3
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview">
          {loading ? <OverviewSkeleton /> : <Overview taxReturn={taxReturn} />}
        </TabsContent>
        <TabsContent value="documents">
          {loading ? <DocumentsSkeleton /> : <DocumentsTab />}
        </TabsContent>
        <TabsContent value="findings">
          {loading ? (
            <FindingsSkeleton />
          ) : (
            <FindingsTab onOpenReview={() => router.push("/review")} />
          )}
        </TabsContent>
        <TabsContent value="tasks">{loading ? <DocumentsSkeleton /> : <TasksTab />}</TabsContent>
        <TabsContent value="activity">
          {loading ? <TimelineSkeleton /> : <ActivityTab />}
        </TabsContent>
      </Tabs>
    </ContentContainer>
  );
}

function Overview({ taxReturn }: { taxReturn: ReturnRecord }) {
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.75fr)]">
      <div className="space-y-5">
        <ContentSection
          title="Return progress"
          description="Current position in the preparation and review workflow."
        >
          <Progress value={taxReturn.progress} label="Overall completion" />
          <div className="mt-7 overflow-x-auto pb-2">
            <div className="min-w-[580px]">
              <StatusStepper
                steps={["Intake", "Preparation", "Review", "Ready to file", "Completed"]}
                current={workflowIndex[taxReturn.status]}
              />
            </div>
          </div>
          <div className="bg-info-soft border-info/20 mt-6 flex gap-3 rounded-lg border p-4">
            <ShieldCheck className="text-info mt-0.5 size-5 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Current step: Reviewer validation</p>
              <p className="text-muted-foreground mt-1 text-xs leading-5">
                Daniel Brooks is reconciling three AI findings against the uploaded source
                documents.
              </p>
            </div>
          </div>
        </ContentSection>

        <div className="grid gap-5 md:grid-cols-2">
          <ContentSection title="Filing summary">
            <DefinitionList
              items={[
                ["Filing method", taxReturn.filingMethod],
                ["Estimated outcome", taxReturn.estimatedOutcome],
                ["Federal forms", "Form 1040 + 4 schedules"],
                ["State returns", "Colorado DR 0104"],
                ["Payment method", "Direct deposit"],
              ]}
            />
          </ContentSection>
          <ContentSection title="Important dates">
            <DefinitionList
              items={[
                ["Return due", taxReturn.dueDateLabel],
                ["Internal review", "Mar 21, 2025"],
                ["Client approval target", "Mar 25, 2025"],
                ["E-file authorization", "Not yet signed"],
                ["Last updated", taxReturn.updatedAt],
              ]}
            />
          </ContentSection>
        </div>

        <ContentSection title="Missing information" description="Items blocking final approval.">
          <div className="space-y-3">
            <MissingItem
              title="Mortgage interest statement"
              detail="Form 1098 is still required to substantiate the itemized deduction."
              priority="High"
            />
            <MissingItem
              title="Charitable contribution receipt"
              detail="Written acknowledgment is needed for the $1,250 non-cash contribution."
              priority="Medium"
            />
          </div>
        </ContentSection>
      </div>

      <div className="space-y-5">
        <ContentSection title="AI summary">
          <div className="bg-accent/40 border-primary/15 rounded-lg border p-4">
            <div className="flex items-center gap-2">
              <Bot className="text-primary size-4" />
              <p className="text-sm font-semibold">Return intelligence</p>
            </div>
            <p className="text-muted-foreground mt-2 text-xs leading-5">
              42 fields were reconciled across four source documents. Two values require human
              confirmation before the return can advance.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <MiniMetric label="Documents" value="4" />
              <MiniMetric label="Findings" value="3" />
              <MiniMetric label="Avg. confidence" value="91%" />
            </div>
          </div>
          <Button variant="outline" className="mt-4 w-full">
            <Sparkles className="size-4" />
            View AI findings
          </Button>
        </ContentSection>

        <ContentSection title="Assigned team">
          <div className="space-y-4">
            <TeamAssignment
              name={taxReturn.preparer}
              initials={taxReturn.preparerInitials}
              role="Tax preparer"
              detail="Owns preparation"
            />
            <TeamAssignment
              name={taxReturn.reviewer}
              initials={taxReturn.reviewerInitials}
              role="Senior reviewer"
              detail="Review in progress"
            />
          </div>
        </ContentSection>

        <ContentSection title="Client information">
          <div className="space-y-3 text-sm">
            <ContactRow icon={Mail} value={taxReturn.clientEmail} />
            <ContactRow icon={Phone} value={taxReturn.clientPhone} />
            <ContactRow icon={MapPin} value="Denver, Colorado" />
          </div>
          <Button variant="outline" size="sm" className="mt-5">
            View client profile
          </Button>
        </ContentSection>
      </div>
    </div>
  );
}

function DocumentsTab() {
  if (!returnDocuments.length) return <NoDocuments />;
  return (
    <section className="bg-card overflow-hidden rounded-xl border">
      <div className="flex flex-col gap-3 border-b p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold">Return documents</h2>
          <p className="text-muted-foreground mt-1 text-xs">
            Processing and AI review status for uploaded source files.
          </p>
        </div>
        <Button variant="outline">
          <FileText className="size-4" />
          Add document
        </Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] text-sm">
          <thead className="bg-muted/70 text-muted-foreground text-left text-xs tracking-wide uppercase">
            <tr>
              <th className="px-5 py-3">Document</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">Upload date</th>
              <th className="px-5 py-3">Processing</th>
              <th className="px-5 py-3">AI confidence</th>
              <th className="px-5 py-3">Review status</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {returnDocuments.map((document) => (
              <tr key={document.id} className="hover:bg-muted/30 border-t">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="bg-secondary text-primary grid size-9 place-items-center rounded-lg">
                      <FileText className="size-4" />
                    </span>
                    <div>
                      <p className="font-medium">{document.name}</p>
                      <p className="text-muted-foreground text-[10px]">{document.id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">{document.type}</td>
                <td className="px-5 py-4">{document.uploadedAt}</td>
                <td className="px-5 py-4">
                  <Badge variant="success">{document.processing}</Badge>
                </td>
                <td className="px-5 py-4">
                  <ConfidenceBadge value={document.confidence} />
                </td>
                <td className="px-5 py-4">
                  <Badge variant={document.review === "Reviewed" ? "success" : "warning"}>
                    {document.review}
                  </Badge>
                </td>
                <td className="px-5 py-4 text-right">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => window.location.assign("/review")}
                  >
                    Open review
                    <ExternalLink className="size-3.5" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function FindingsTab({ onOpenReview }: { onOpenReview(): void }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold">AI findings</h2>
          <p className="text-muted-foreground mt-1 text-xs">
            Recommendations generated from the return and source-document comparison.
          </p>
        </div>
        <Button onClick={onOpenReview}>
          <FileSearch className="size-4" />
          Open review workspace
        </Button>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {returnFindings.map((finding) => (
          <Card key={finding.id} className="overflow-hidden">
            <div className="bg-accent/40 flex flex-wrap items-center gap-2 border-b px-5 py-3">
              <Sparkles className="text-primary size-4" />
              <span className="text-primary text-xs font-semibold tracking-wide uppercase">
                AI finding
              </span>
              <ConfidenceBadge value={finding.confidence} />
              <Badge
                className="ml-auto"
                variant={
                  finding.status === "accepted"
                    ? "success"
                    : finding.status === "rejected"
                      ? "destructive"
                      : "warning"
                }
              >
                {finding.status}
              </Badge>
            </div>
            <div className="p-5">
              <h3 className="font-semibold">{finding.title}</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-6">{finding.summary}</p>
              <div className="mt-4">
                <EvidenceCard
                  title="Evidence summary"
                  source={finding.evidence}
                  excerpt="The supporting source field was matched to the related return line."
                  onOpen={onOpenReview}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function TasksTab() {
  if (!returnTasks.length) return <NoTasks />;
  return (
    <ContentSection title="Return tasks" description="Open work required to advance this return.">
      <TaskList tasks={returnTasks} />
    </ContentSection>
  );
}

function ActivityTab() {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <ContentSection title="Activity timeline" description="Recent changes to this return.">
        <RecommendationTimeline items={returnActivity} />
      </ContentSection>
      <Card className="h-fit p-5">
        <FileCheck2 className="text-primary size-5" />
        <h3 className="mt-3 font-semibold">Audit history</h3>
        <p className="text-muted-foreground mt-2 text-xs leading-5">
          Document uploads, AI processing, review decisions, and workflow status changes are
          represented in this mock timeline.
        </p>
      </Card>
    </div>
  );
}

function DefinitionList({ items }: { items: Array<[string, string]> }) {
  return (
    <dl className="space-y-3">
      {items.map(([label, value]) => (
        <div key={label} className="flex items-start justify-between gap-4 text-sm">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="text-right font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function MissingItem({
  title,
  detail,
  priority,
}: {
  title: string;
  detail: string;
  priority: "High" | "Medium";
}) {
  return (
    <div className="border-warning/25 bg-warning-soft flex items-start gap-3 rounded-lg border p-4">
      <AlertTriangle className="text-warning mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-muted-foreground mt-1 text-xs leading-5">{detail}</p>
      </div>
      <Badge variant="warning">{priority}</Badge>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card rounded-lg border px-2 py-3">
      <p className="text-lg font-semibold">{value}</p>
      <p className="text-muted-foreground mt-0.5 text-[10px]">{label}</p>
    </div>
  );
}

function TeamAssignment({
  name,
  initials,
  role,
  detail,
}: {
  name: string;
  initials: string;
  role: string;
  detail: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <Avatar alt={name} fallback={initials} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{name}</p>
        <p className="text-muted-foreground text-xs">
          {role} · {detail}
        </p>
      </div>
      <CheckCircle2 className="text-success size-4" />
    </div>
  );
}

function ContactRow({
  icon: Icon,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  value: string;
}) {
  return (
    <div className="text-muted-foreground flex items-center gap-2">
      <Icon className="size-4" />
      <span className="text-foreground truncate">{value}</span>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.75fr)]">
      <div className="space-y-5">
        <CardSkeleton />
        <div className="grid gap-5 md:grid-cols-2">
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <CardSkeleton />
      </div>
      <div className="space-y-5">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}

function DocumentsSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, index) => (
        <DocumentSkeleton key={index} />
      ))}
    </div>
  );
}

function FindingsSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {Array.from({ length: 3 }).map((_, index) => (
        <CardSkeleton key={index} />
      ))}
    </div>
  );
}
