"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  Bot,
  BrainCircuit,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock3,
  FileCheck2,
  FileSearch,
  FileText,
  History,
  Info,
  RefreshCw,
  Scale,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ConfidenceBadge } from "@/components/ai";
import { MetricCard } from "@/components/cards";
import { ContentContainer } from "@/components/layout/content-container";
import { PageHeader } from "@/components/layout/page-header";
import { ActivityTimeline } from "@/components/timeline";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  auditEvents,
  processingRuns,
  processingStages,
  recommendations as initialRecommendations,
  type Recommendation,
  type RecommendationCategory,
} from "./processing-data";

const categories: Array<RecommendationCategory | "All"> = [
  "All",
  "Needs Review",
  "Missing Information",
  "Accepted",
  "Rejected",
];

const categoryVariant = {
  Accepted: "success",
  Rejected: "destructive",
  "Needs Review": "warning",
  "Missing Information": "info",
} as const;

function ProcessingTimeline({ activeStage, running }: { activeStage: number; running: boolean }) {
  return (
    <ol className="grid gap-0 lg:grid-cols-7" aria-label="AI processing timeline">
      {processingStages.map((stage, index) => {
        const complete =
          index < activeStage || (!running && activeStage === processingStages.length);
        const active = running && index === activeStage;
        return (
          <li
            key={stage.id}
            className="relative flex gap-3 pb-5 lg:flex-col lg:items-center lg:pb-0 lg:text-center"
          >
            {index < processingStages.length - 1 ? (
              <span
                className={cn(
                  "bg-border absolute top-5 left-5 h-full w-px lg:top-5 lg:left-1/2 lg:h-px lg:w-full",
                  complete && "bg-primary",
                )}
              />
            ) : null}
            <motion.span
              animate={active ? { scale: [1, 1.12, 1] } : { scale: 1 }}
              transition={active ? { duration: 1.2, repeat: Infinity } : undefined}
              className={cn(
                "bg-card relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border",
                complete && "border-primary bg-primary text-primary-foreground",
                active && "border-primary text-primary ring-primary/15 ring-4",
              )}
              aria-current={active ? "step" : undefined}
            >
              {complete ? (
                <Check className="size-4" />
              ) : active ? (
                <RefreshCw className="size-4 animate-spin" />
              ) : (
                <Circle className="size-2 fill-current" />
              )}
            </motion.span>
            <div className="relative z-10 lg:px-2">
              <p className="text-xs font-semibold">{stage.label}</p>
              <p className="text-muted-foreground mt-1 text-[10px] leading-4">{stage.detail}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function RecommendationCard({
  recommendation,
  onCategoryChange,
}: {
  recommendation: Recommendation;
  onCategoryChange(category: RecommendationCategory): void;
}) {
  return (
    <motion.article layout>
      <Card className="border-primary/15 overflow-hidden">
        <div className="bg-accent/35 flex flex-wrap items-center gap-2 border-b px-4 py-3">
          <Sparkles className="text-primary size-4" />
          <Badge variant={categoryVariant[recommendation.category]}>
            {recommendation.category}
          </Badge>
          <ConfidenceBadge value={recommendation.confidence} />
          <span className="text-muted-foreground ml-auto text-[10px] font-medium">
            {recommendation.id}
          </span>
        </div>
        <div className="p-5">
          <h3 className="font-semibold tracking-[-0.01em]">{recommendation.title}</h3>
          <p className="text-muted-foreground mt-1 text-xs">{recommendation.field}</p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="bg-muted/55 rounded-lg p-3">
              <p className="text-muted-foreground text-[10px] font-semibold tracking-wide uppercase">
                Source value
              </p>
              <p className="mt-1 text-sm font-semibold">{recommendation.originalValue}</p>
            </div>
            <div className="border-primary/20 bg-accent/40 rounded-lg border p-3">
              <p className="text-primary text-[10px] font-semibold tracking-wide uppercase">
                Recommended value
              </p>
              <p className="mt-1 text-sm font-semibold">{recommendation.suggestedValue}</p>
            </div>
          </div>

          <Accordion type="multiple" className="mt-3 rounded-lg border px-3">
            <AccordionItem value="reasoning">
              <AccordionTrigger>
                <span className="flex items-center gap-2">
                  <BrainCircuit className="text-primary size-4" /> Reasoning
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <ol className="space-y-2">
                  {recommendation.reasoning.map((reason, index) => (
                    <li key={reason} className="flex gap-2 text-xs leading-5">
                      <span className="text-foreground font-semibold">{index + 1}.</span>
                      {reason}
                    </li>
                  ))}
                </ol>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="evidence">
              <AccordionTrigger>
                <span className="flex items-center gap-2">
                  <FileSearch className="text-primary size-4" /> Evidence and source
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <p className="text-foreground text-xs font-semibold">
                  {recommendation.sourceDocument}
                </p>
                <blockquote className="border-primary/40 mt-2 border-l-2 pl-3 text-xs leading-5">
                  {recommendation.evidence}
                </blockquote>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="rule">
              <AccordionTrigger>
                <span className="flex items-center gap-2">
                  <Scale className="text-primary size-4" /> Business rule and impact
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <p className="text-xs leading-5">{recommendation.businessRule}</p>
                <div className="bg-warning-soft text-warning mt-3 rounded-md p-3 text-xs font-medium">
                  {recommendation.potentialImpact}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" onClick={() => onCategoryChange("Accepted")}>
              <CheckCircle2 className="size-3.5" /> Accept
            </Button>
            <Button size="sm" variant="outline" onClick={() => onCategoryChange("Needs Review")}>
              <Info className="size-3.5" /> Needs review
            </Button>
            <Button size="sm" variant="ghost" onClick={() => onCategoryChange("Rejected")}>
              <X className="size-3.5" /> Reject
            </Button>
          </div>
        </div>
      </Card>
    </motion.article>
  );
}

export function AIProcessingWorkspace() {
  const [activeStage, setActiveStage] = useState(0);
  const [running, setRunning] = useState(true);
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [recommendations, setRecommendations] = useState(initialRecommendations);
  const progress = running
    ? Math.round(((activeStage + 0.45) / processingStages.length) * 100)
    : 100;

  useEffect(() => {
    if (!running || activeStage >= processingStages.length) return;
    const timeout = window.setTimeout(() => {
      const nextStage = activeStage + 1;
      setActiveStage(nextStage);
      if (nextStage >= processingStages.length) setRunning(false);
    }, processingStages[activeStage]?.durationMs ?? 500);
    return () => window.clearTimeout(timeout);
  }, [activeStage, running]);

  const visibleRecommendations = useMemo(
    () =>
      category === "All"
        ? recommendations
        : recommendations.filter((item) => item.category === category),
    [category, recommendations],
  );

  const restart = () => {
    setActiveStage(0);
    setRunning(true);
  };

  return (
    <ContentContainer className="max-w-[1540px] space-y-6">
      <PageHeader
        eyebrow="AI processing center"
        title="Document intelligence"
        description="Trace every extraction, validation, and recommendation from source evidence to human decision."
        actions={
          <Button variant="outline" onClick={restart} disabled={running}>
            <RefreshCw className="size-4" /> Run analysis again
          </Button>
        }
      />

      <section
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="AI processing metrics"
      >
        <MetricCard
          label="Extracted fields"
          value="37"
          detail="35 high-confidence fields"
          icon={FileText}
        />
        <MetricCard
          label="Mean confidence"
          value="96.2%"
          detail="2 fields below review threshold"
          icon={ShieldCheck}
        />
        <MetricCard
          label="Rules evaluated"
          value="42"
          detail="Federal and Colorado validations"
          icon={Scale}
        />
        <MetricCard
          label="Material findings"
          value="4"
          detail="2 require human attention"
          icon={BrainCircuit}
        />
      </section>

      <Card className="overflow-hidden">
        <div className="bg-accent/30 flex flex-col gap-4 border-b p-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <span className="bg-primary text-primary-foreground flex size-10 items-center justify-center rounded-lg">
              {running ? (
                <Bot className="size-5 animate-pulse" />
              ) : (
                <FileCheck2 className="size-5" />
              )}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold">Bennett_2025_W2_Northwind.pdf</h2>
                <Badge variant={running ? "info" : "success"}>
                  {running
                    ? (processingStages[activeStage]?.label ?? "Finalizing")
                    : "Review ready"}
                </Badge>
              </div>
              <p className="text-muted-foreground mt-1 text-xs">
                Bennett Household · 2025 Individual · Form 1040
              </p>
            </div>
          </div>
          <div className="w-full md:max-w-xs">
            <Progress value={progress} label={running ? "AI processing" : "Analysis complete"} />
          </div>
        </div>
        <div className="p-5 lg:p-6">
          <ProcessingTimeline activeStage={activeStage} running={running} />
        </div>
      </Card>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="space-y-4" aria-labelledby="recommendations-title">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="recommendations-title" className="font-semibold">
                AI recommendations
              </h2>
              <p className="text-muted-foreground mt-1 text-xs">
                Evidence-backed findings ordered by potential filing impact.
              </p>
            </div>
            <Tabs value={category} onValueChange={(value) => setCategory(value as typeof category)}>
              <TabsList className="h-auto flex-wrap">
                {categories.map((item) => (
                  <TabsTrigger key={item} value={item} className="text-xs">
                    {item}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {running ? (
            <Card className="grid min-h-72 place-items-center p-8 text-center">
              <div>
                <span className="bg-accent text-primary mx-auto flex size-12 items-center justify-center rounded-full">
                  <BrainCircuit className="size-5 animate-pulse" />
                </span>
                <h3 className="mt-4 font-semibold">Building evidence-backed findings</h3>
                <p className="text-muted-foreground mt-2 max-w-sm text-sm">
                  Recommendations become available after cross-validation and tax-rule evaluation.
                </p>
              </div>
            </Card>
          ) : visibleRecommendations.length ? (
            <AnimatePresence mode="popLayout">
              <div className="space-y-4">
                {visibleRecommendations.map((recommendation) => (
                  <RecommendationCard
                    key={recommendation.id}
                    recommendation={recommendation}
                    onCategoryChange={(nextCategory) =>
                      setRecommendations((current) =>
                        current.map((item) =>
                          item.id === recommendation.id
                            ? { ...item, category: nextCategory }
                            : item,
                        ),
                      )
                    }
                  />
                ))}
              </div>
            </AnimatePresence>
          ) : (
            <Card className="grid min-h-52 place-items-center border-dashed p-6 text-center">
              <div>
                <CheckCircle2 className="text-success mx-auto size-7" />
                <p className="mt-3 text-sm font-semibold">No recommendations in this category</p>
                <p className="text-muted-foreground mt-1 text-xs">
                  Decisions will appear here as reviewers classify findings.
                </p>
              </div>
            </Card>
          )}
        </section>

        <aside className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="text-primary size-4" /> Model provenance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="divide-y text-xs">
                {[
                  ["AI version", "Ledgerly Tax Intelligence 3.8.2"],
                  ["Extraction model", "Ledgerly Extract Pro"],
                  ["Ruleset", "tax-us-2025.4"],
                  ["Processing duration", running ? "In progress" : "8.4 seconds"],
                  ["Document hash", "9c0f…a72e"],
                  ["Region", "US · isolated processing"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 py-3">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="text-right font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="text-primary size-4" /> Audit trail
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ActivityTimeline items={auditEvents} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock3 className="text-primary size-4" /> Processing history
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {processingRuns.map((run) => (
                <div key={run.id} className="rounded-lg border p-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="text-success size-4" />
                    <p className="min-w-0 flex-1 truncate text-xs font-semibold">{run.fileName}</p>
                    <ChevronRight className="text-muted-foreground size-3.5" />
                  </div>
                  <div className="text-muted-foreground mt-2 flex justify-between text-[10px]">
                    <span>{run.id}</span>
                    <span>{run.duration}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </aside>
      </div>
    </ContentContainer>
  );
}
