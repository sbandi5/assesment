"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  CheckCircle2,
  ChevronRight,
  FileText,
  Focus,
  History,
  LoaderCircle,
  Maximize2,
  Pencil,
  Search,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ConfidenceBadge, EvidenceCard, RecommendationTimeline } from "@/components/ai";
import {
  DocumentCard,
  DocumentPreview,
  DocumentStatusBadge,
  PageNavigator,
  ZoomToolbar,
} from "@/components/documents";
import { NoSearchResults } from "@/components/feedback";
import { CardSkeleton, DocumentSkeleton } from "@/components/feedback/skeletons";
import { ContentContainer } from "@/components/layout/content-container";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  reviewDocuments,
  reviewRecommendations,
  type ReviewDocument,
  type ReviewRecommendation,
} from "./review-data";

type Decision = "pending" | "accepted" | "rejected";

export function ReviewWorkspace() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [documentId, setDocumentId] = useState(reviewDocuments[0].id);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(92);

  useEffect(() => {
    const timeout = window.setTimeout(() => setLoading(false), 550);
    return () => window.clearTimeout(timeout);
  }, []);

  const filteredDocuments = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return reviewDocuments;
    return reviewDocuments.filter((document) =>
      `${document.name} ${document.form} ${document.client}`.toLowerCase().includes(normalized),
    );
  }, [query]);

  const activeDocument =
    reviewDocuments.find((document) => document.id === documentId) ?? reviewDocuments[0];

  const selectDocument = (document: ReviewDocument) => {
    setDocumentId(document.id);
    setPage(1);
    setZoom(92);
  };

  return (
    <ContentContainer className="max-w-[1760px] pb-10">
      <PageHeader
        eyebrow="AI document review"
        title="Review workspace"
        description="Validate extracted tax data against source documents before it reaches the return."
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="info" className="gap-1.5">
              <LoaderCircle className="size-3 animate-spin" />
              AI analysis active
            </Badge>
            <Button size="sm" onClick={() => router.push("/tasks")}>
              <CheckCircle2 className="size-4" />
              Complete review
            </Button>
          </div>
        }
      />

      <div className="mt-5 grid gap-4 xl:grid-cols-[260px_minmax(440px,1fr)_390px]">
        <DocumentListPanel
          loading={loading}
          query={query}
          onQueryChange={setQuery}
          documents={filteredDocuments}
          activeDocumentId={documentId}
          onSelect={selectDocument}
        />
        <DocumentViewerPanel
          loading={loading}
          document={activeDocument}
          page={page}
          zoom={zoom}
          onPageChange={setPage}
          onZoomChange={setZoom}
        />
        <RecommendationPanel key={activeDocument.id} loading={loading} document={activeDocument} />
      </div>
    </ContentContainer>
  );
}

function DocumentListPanel({
  loading,
  query,
  onQueryChange,
  documents,
  activeDocumentId,
  onSelect,
}: {
  loading: boolean;
  query: string;
  onQueryChange(value: string): void;
  documents: ReviewDocument[];
  activeDocumentId: string;
  onSelect(document: ReviewDocument): void;
}) {
  return (
    <aside className="bg-card overflow-hidden rounded-xl border xl:h-[calc(100vh-11.5rem)]">
      <div className="border-b p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold">Source documents</h2>
            <p className="text-muted-foreground mt-0.5 text-xs">
              {reviewDocuments.length} files · 3 analyzed
            </p>
          </div>
          <Button size="icon" variant="outline" className="size-8" aria-label="Upload document">
            <Upload className="size-3.5" />
          </Button>
        </div>
        <label className="relative mt-3 block">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-3.5 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search documents"
            className="h-9 pl-9 text-xs"
            aria-label="Search documents"
          />
        </label>
      </div>

      <div className="max-h-[340px] space-y-2 overflow-y-auto p-3 lg:max-h-[460px] xl:max-h-[calc(100vh-23rem)]">
        {loading ? (
          Array.from({ length: 4 }).map((_, index) => <DocumentSkeleton key={index} />)
        ) : documents.length ? (
          documents.map((document) => (
            <DocumentCard
              key={document.id}
              document={document}
              selected={activeDocumentId === document.id}
              onSelect={() => onSelect(document)}
            />
          ))
        ) : (
          <NoSearchResults />
        )}
      </div>

      <div className="bg-muted/20 border-t p-4">
        <Progress value={68} label="Batch review progress" />
        <div className="text-muted-foreground mt-3 flex items-center justify-between text-[11px]">
          <span>8 of 12 fields reviewed</span>
          <span>4 remaining</span>
        </div>
      </div>
    </aside>
  );
}

function DocumentViewerPanel({
  loading,
  document,
  page,
  zoom,
  onPageChange,
  onZoomChange,
}: {
  loading: boolean;
  document: ReviewDocument;
  page: number;
  zoom: number;
  onPageChange(page: number): void;
  onZoomChange(zoom: number): void;
}) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement)
        return;
      if (event.key === "ArrowLeft") onPageChange(Math.max(1, page - 1));
      if (event.key === "ArrowRight") onPageChange(Math.min(document.pages, page + 1));
      if (event.key === "+" || event.key === "=") onZoomChange(Math.min(160, zoom + 10));
      if (event.key === "-") onZoomChange(Math.max(50, zoom - 10));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [document.pages, onPageChange, onZoomChange, page, zoom]);

  return (
    <section className="bg-card min-w-0 overflow-hidden rounded-xl border lg:col-span-2 xl:col-span-1">
      <div className="flex flex-col gap-3 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <FileText className="text-primary size-4 shrink-0" />
            <h2 className="truncate text-sm font-semibold">{document.name}</h2>
            <DocumentStatusBadge status={document.status} />
          </div>
          <p className="text-muted-foreground mt-0.5 truncate text-xs">
            {document.client} · {document.form} · {document.size}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <PageNavigator page={page} pages={document.pages} onChange={onPageChange} />
          <Button
            variant="outline"
            size="sm"
            className="h-9 px-2.5"
            onClick={() => onZoomChange(84)}
            aria-label="Fit document to width"
          >
            <Maximize2 className="size-3.5" />
            <span className="hidden sm:inline">Fit width</span>
          </Button>
          <ZoomToolbar zoom={zoom} onZoomChange={onZoomChange} />
        </div>
      </div>

      <div className="bg-[#dfe3e1] p-3 dark:bg-[#080d0b]">
        {loading ? (
          <div className="grid min-h-[650px] place-items-center">
            <div className="bg-card aspect-[8.5/11] w-full max-w-[560px] animate-pulse rounded-sm shadow-2xl" />
          </div>
        ) : (
          <DocumentPreview className="min-h-[650px] rounded-lg border-0 bg-transparent p-4 xl:h-[calc(100vh-17rem)]">
            <motion.div
              key={`${document.id}-${page}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              style={{ width: `${zoom}%` }}
              className="my-auto max-w-[680px] min-w-[500px] origin-top transition-[width] duration-200"
            >
              <MockTaxDocument document={document} page={page} />
            </motion.div>
          </DocumentPreview>
        )}
      </div>

      <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-[11px]">
        <span className="flex items-center gap-1.5">
          <Focus className="size-3" />3 highlighted fields require review
        </span>
        <span>Keyboard: ← → pages · + − zoom</span>
      </div>
    </section>
  );
}

function MockTaxDocument({ document, page }: { document: ReviewDocument; page: number }) {
  return (
    <article
      className="relative aspect-[8.5/11] overflow-hidden bg-white p-[7%] text-[9px] text-slate-800 shadow-2xl"
      aria-label={`${document.form}, page ${page}`}
    >
      <div className="flex items-start justify-between border-b-2 border-slate-900 pb-2">
        <div>
          <p className="font-bold tracking-wide">
            Department of the Treasury—Internal Revenue Service
          </p>
          <div className="mt-1 flex items-end gap-2">
            <span className="text-[28px] leading-none font-black">
              {page === 1 ? "1040" : "1040"}
            </span>
            <div>
              <p className="text-[12px] font-bold">U.S. Individual Income Tax Return</p>
              <p className="text-slate-500">For calendar year 2024</p>
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[18px] font-bold">2024</p>
          <p>OMB No. 1545-0074</p>
        </div>
      </div>

      <div className="grid grid-cols-2 border-x border-slate-400">
        <FormCell label="Your first name and initial" value="Olivia M." />
        <FormCell label="Last name" value="Martin" />
        <FormCell label="Home address" value="1847 Canyon Ridge Drive" />
        <FormCell label="City, town or post office" value="Denver, CO 80206" />
      </div>

      <div className="mt-2 border border-slate-500">
        <div className="bg-slate-100 px-2 py-1 font-bold">Filing status</div>
        <div className="flex gap-5 p-2">
          {["Single", "Married filing jointly", "Head of household"].map((label, index) => (
            <span key={label} className="flex items-center gap-1">
              <span className="grid size-3 place-items-center border border-slate-700">
                {index === 0 ? "✓" : ""}
              </span>
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-3 border border-slate-500">
        <div className="grid grid-cols-[30px_1fr_118px] bg-slate-100 font-bold">
          <span className="p-1.5">Line</span>
          <span className="border-l p-1.5">Income</span>
          <span className="border-l p-1.5 text-right">Amount</span>
        </div>
        <TaxLine
          number="1a"
          label="Total amount from Form(s) W-2, box 1"
          value="$128,450"
          highlight
        />
        <TaxLine number="2b" label="Taxable interest" value="$1,842" highlight />
        <TaxLine number="3a" label="Qualified dividends" value="$2,860" highlight />
        <TaxLine number="3b" label="Ordinary dividends" value="$3,108" />
        <TaxLine number="7" label="Capital gain or (loss)" value="$8,420" />
        <TaxLine number="9" label="Total income" value="$145,820" strong />
        <TaxLine number="11" label="Adjusted gross income" value="$139,560" strong />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="border border-slate-500 p-2">
          <p className="font-bold">Standard deduction</p>
          <p className="mt-1 text-slate-500">Single or married filing separately: $14,600</p>
        </div>
        <div className="border border-slate-500 p-2">
          <p className="font-bold">Tax and credits</p>
          <p className="mt-1">Tentative tax: $22,416</p>
        </div>
      </div>

      <div className="absolute right-[7%] bottom-[5%] left-[7%] flex justify-between border-t pt-2 text-slate-500">
        <span>Form 1040 (2024)</span>
        <span>Page {page}</span>
      </div>
    </article>
  );
}

function FormCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-h-10 border-r border-b border-slate-400 p-1.5 last:border-r-0">
      <p className="text-[7px] text-slate-500">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}

function TaxLine({
  number,
  label,
  value,
  highlight,
  strong,
}: {
  number: string;
  label: string;
  value: string;
  highlight?: boolean;
  strong?: boolean;
}) {
  return (
    <div className={cn("grid grid-cols-[30px_1fr_118px] border-t", strong && "font-bold")}>
      <span className="p-1.5 text-center font-bold">{number}</span>
      <span className="border-l p-1.5">{label}</span>
      <span
        className={cn(
          "relative border-l p-1.5 text-right tabular-nums",
          highlight && "bg-amber-100 font-bold ring-2 ring-amber-400 ring-inset",
        )}
      >
        {highlight ? (
          <span className="absolute -top-2 right-1 rounded bg-amber-500 px-1 text-[6px] tracking-wide text-black uppercase">
            Review
          </span>
        ) : null}
        {value}
      </span>
    </div>
  );
}

function RecommendationPanel({
  loading,
  document,
}: {
  loading: boolean;
  document: ReviewDocument;
}) {
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      reviewRecommendations.map((recommendation) => [
        recommendation.id,
        recommendation.suggestedValue,
      ]),
    ),
  );
  const completed = Object.values(decisions).filter((decision) => decision !== "pending").length;
  const reviewProgress = Math.round((completed / reviewRecommendations.length) * 100);

  const decide = (id: string, decision: Decision) => {
    setDecisions((current) => ({ ...current, [id]: decision }));
    setEditing(null);
  };

  return (
    <aside className="bg-card overflow-hidden rounded-xl border xl:h-[calc(100vh-11.5rem)]">
      <div className="border-b p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-accent text-primary grid size-8 place-items-center rounded-lg">
                <Sparkles className="size-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">AI review</h2>
                <p className="text-muted-foreground text-xs">3 recommendations found</p>
              </div>
            </div>
          </div>
          <Badge variant={completed === 3 ? "success" : "warning"}>{completed} / 3 reviewed</Badge>
        </div>
        <Progress value={reviewProgress} className="mt-4" />
      </div>

      <Tabs defaultValue="recommendations" className="flex h-[calc(100%-105px)] flex-col">
        <div className="border-b px-4 pt-3">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent
          value="recommendations"
          className="mt-0 flex-1 space-y-3 overflow-y-auto p-3 focus-visible:ring-inset"
        >
          {loading ? (
            Array.from({ length: 3 }).map((_, index) => <CardSkeleton key={index} />)
          ) : document.status === "processing" ? (
            <ProcessingState />
          ) : (
            <AnimatePresence initial={false}>
              {reviewRecommendations.map((recommendation, index) => (
                <RecommendationCard
                  key={recommendation.id}
                  recommendation={recommendation}
                  index={index}
                  decision={decisions[recommendation.id] ?? "pending"}
                  editing={editing === recommendation.id}
                  value={values[recommendation.id]}
                  onValueChange={(value) =>
                    setValues((current) => ({ ...current, [recommendation.id]: value }))
                  }
                  onEdit={() => setEditing(recommendation.id)}
                  onCancelEdit={() => setEditing(null)}
                  onAccept={() => decide(recommendation.id, "accepted")}
                  onReject={() => decide(recommendation.id, "rejected")}
                  onReset={() => decide(recommendation.id, "pending")}
                />
              ))}
            </AnimatePresence>
          )}
        </TabsContent>
        <TabsContent
          value="activity"
          className="mt-0 flex-1 overflow-y-auto p-5 focus-visible:ring-inset"
        >
          <RecommendationTimeline
            items={[
              { title: "Document uploaded", date: "10:32 AM", status: "Complete" },
              { title: "Text extraction completed", date: "10:33 AM", status: "Complete" },
              { title: "Tax fields mapped", date: "10:33 AM", status: "Complete" },
              { title: "AI recommendations generated", date: "10:34 AM", status: "Complete" },
              { title: "Human review", date: "Now", status: `${completed} of 3 complete` },
            ]}
          />
          <Card className="bg-info-soft border-info/20 mt-6 p-4">
            <div className="flex gap-3">
              <History className="text-info mt-0.5 size-4" />
              <div>
                <p className="text-sm font-semibold">Audit trail enabled</p>
                <p className="text-muted-foreground mt-1 text-xs leading-5">
                  Review decisions are shown here for demonstration only and are not persisted.
                </p>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </aside>
  );
}

function RecommendationCard({
  recommendation,
  index,
  decision,
  editing,
  value,
  onValueChange,
  onEdit,
  onCancelEdit,
  onAccept,
  onReject,
  onReset,
}: {
  recommendation: ReviewRecommendation;
  index: number;
  decision: Decision;
  editing: boolean;
  value: string;
  onValueChange(value: string): void;
  onEdit(): void;
  onCancelEdit(): void;
  onAccept(): void;
  onReject(): void;
  onReset(): void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.2 }}
    >
      <Card
        className={cn(
          "overflow-hidden transition-[border-color,box-shadow]",
          decision === "accepted" && "border-success/40 shadow-[0_0_0_1px_var(--success-soft)]",
          decision === "rejected" && "border-destructive/30 opacity-75",
        )}
      >
        <div className="flex items-start justify-between gap-3 border-b p-4">
          <div>
            <p className="text-sm font-semibold">{recommendation.label}</p>
            <p className="text-muted-foreground mt-0.5 text-[11px]">
              Form 1040 · {recommendation.field}
            </p>
          </div>
          {decision === "pending" ? (
            <ConfidenceBadge value={recommendation.confidence} />
          ) : (
            <Badge variant={decision === "accepted" ? "success" : "destructive"}>
              {decision === "accepted" ? (
                <Check className="mr-1 size-3" />
              ) : (
                <X className="mr-1 size-3" />
              )}
              {decision}
            </Badge>
          )}
        </div>

        <div className="space-y-4 p-4">
          <p className="text-muted-foreground text-xs leading-5">{recommendation.explanation}</p>
          <div className="grid grid-cols-[1fr_20px_1fr] items-center gap-2">
            <ValueBox label="Original" value={recommendation.originalValue} muted />
            <ChevronRight className="text-muted-foreground size-4" />
            {editing ? (
              <div>
                <label
                  htmlFor={`edit-${recommendation.id}`}
                  className="text-muted-foreground mb-1 block text-[10px] font-semibold tracking-wide uppercase"
                >
                  Suggested
                </label>
                <Input
                  id={`edit-${recommendation.id}`}
                  autoFocus
                  value={value}
                  onChange={(event) => onValueChange(event.target.value)}
                  className="h-9 font-semibold"
                />
              </div>
            ) : (
              <ValueBox label="Suggested" value={value} />
            )}
          </div>

          <EvidenceCard
            title={`Evidence · Page ${recommendation.evidence.page}`}
            source={recommendation.evidence.source}
            excerpt={recommendation.evidence.excerpt}
          />

          {decision === "pending" ? (
            <div className="flex flex-wrap gap-2">
              {editing ? (
                <>
                  <Button size="sm" onClick={onAccept}>
                    <Check className="size-3.5" />
                    Save & accept
                  </Button>
                  <Button size="sm" variant="ghost" onClick={onCancelEdit}>
                    Cancel
                  </Button>
                </>
              ) : (
                <>
                  <Button size="sm" onClick={onAccept}>
                    <Check className="size-3.5" />
                    Accept
                  </Button>
                  <Button size="sm" variant="outline" onClick={onReject}>
                    <X className="size-3.5" />
                    Reject
                  </Button>
                  <Button size="sm" variant="ghost" onClick={onEdit}>
                    <Pencil className="size-3.5" />
                    Edit
                  </Button>
                </>
              )}
            </div>
          ) : (
            <Button size="sm" variant="ghost" onClick={onReset}>
              Change decision
            </Button>
          )}
        </div>
      </Card>
    </motion.div>
  );
}

function ValueBox({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-lg border p-2.5",
        muted ? "bg-muted/40" : "border-primary/25 bg-accent/40",
      )}
    >
      <p className="text-muted-foreground text-[10px] font-semibold tracking-wide uppercase">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function ProcessingState() {
  return (
    <div className="flex min-h-80 flex-col items-center justify-center px-6 text-center">
      <span className="bg-info-soft text-info grid size-12 place-items-center rounded-full">
        <LoaderCircle className="size-5 animate-spin" />
      </span>
      <h3 className="mt-4 text-sm font-semibold">Analyzing document</h3>
      <p className="text-muted-foreground mt-1 max-w-xs text-xs leading-5">
        AI recommendations will appear when mock processing is complete.
      </p>
      <Progress value={36} className="mt-5 w-full max-w-52" />
    </div>
  );
}
