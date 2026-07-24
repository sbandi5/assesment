import { Bot, CheckCircle2, ExternalLink, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export function ConfidenceBadge({ value }: { value: number }) {
  const variant = value >= 85 ? "success" : value >= 65 ? "warning" : "destructive";
  return <Badge variant={variant}>{value}% confidence</Badge>;
}
export function ConfidenceMeter({
  value,
  label = "Confidence",
}: {
  value: number;
  label?: string;
}) {
  return <Progress value={value} label={label} />;
}
export function AIRecommendationCard({
  title,
  summary,
  confidence,
  children,
  onAccept,
  onReview,
}: {
  title: string;
  summary: string;
  confidence: number;
  children?: React.ReactNode;
  onAccept?: () => void;
  onReview?: () => void;
}) {
  return (
    <Card className="border-primary/20 overflow-hidden">
      <div className="bg-accent/50 flex items-center gap-2 border-b px-5 py-3">
        <Sparkles className="text-primary size-4" />
        <span className="text-primary text-xs font-semibold tracking-wide uppercase">
          AI recommendation
        </span>
        <ConfidenceBadge value={confidence} />
      </div>
      <div className="p-5">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-muted-foreground mt-1 text-sm leading-6">{summary}</p>
        {children && <div className="mt-4">{children}</div>}
        <div className="mt-5 flex gap-2">
          <Button onClick={onAccept}>Accept</Button>
          <Button variant="outline" onClick={onReview}>
            Review evidence
          </Button>
        </div>
      </div>
    </Card>
  );
}
export function AIInsightPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <aside className="border-primary/20 bg-accent/30 rounded-xl border p-5">
      <div className="flex items-center gap-2">
        <Bot className="text-primary size-5" />
        <h3 className="font-semibold">{title}</h3>
      </div>
      <div className="text-muted-foreground mt-3 text-sm leading-6">{children}</div>
    </aside>
  );
}
export function AIReasoningCard({ reasoning }: { reasoning: string[] }) {
  return (
    <Card className="p-5">
      <h3 className="text-sm font-semibold">Why this was suggested</h3>
      <ol className="mt-3 space-y-2">
        {reasoning.map((reason, index) => (
          <li key={reason} className="text-muted-foreground flex gap-2 text-xs leading-5">
            <span className="text-foreground font-semibold">{index + 1}.</span>
            {reason}
          </li>
        ))}
      </ol>
    </Card>
  );
}
export function EvidenceCard({
  title,
  source,
  excerpt,
  onOpen,
}: {
  title: string;
  source: string;
  excerpt: string;
  onOpen?: () => void;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-muted-foreground mt-0.5 text-xs">{source}</p>
        </div>
        <Button variant="ghost" size="icon" onClick={onOpen} aria-label={`Open evidence ${title}`}>
          <ExternalLink className="size-4" />
        </Button>
      </div>
      <blockquote className="border-primary/40 text-muted-foreground mt-3 border-l-2 pl-3 text-xs leading-5 italic">
        {excerpt}
      </blockquote>
    </Card>
  );
}
export const SuggestionCard = AIRecommendationCard;
export function RecommendationTimeline({
  items,
}: {
  items: { title: string; date: string; status: string }[];
}) {
  return (
    <div className="space-y-0">
      {items.map((item, index) => (
        <div key={`${item.title}-${index}`} className="relative flex gap-3 pb-5 last:pb-0">
          {index < items.length - 1 && (
            <span className="bg-border absolute top-4 left-[7px] h-full w-px" />
          )}
          <span className="border-background bg-primary relative mt-1 size-4 rounded-full border-4" />
          <div>
            <p className="text-sm font-medium">{item.title}</p>
            <p className="text-muted-foreground text-xs">
              {item.date} · {item.status}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
export function ReviewPanel({
  title,
  children,
  actions,
}: {
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <Card>
      <div className="flex items-center gap-2 border-b p-4">
        <ShieldCheck className="text-primary size-4" />
        <h3 className="font-semibold">{title}</h3>
      </div>
      <div className="p-4">{children}</div>
      {actions && <div className="flex justify-end gap-2 border-t p-4">{actions}</div>}
    </Card>
  );
}
export function HumanOverrideBadge() {
  return (
    <Badge variant="outline">
      <ShieldCheck className="mr-1 size-3" />
      Human override
    </Badge>
  );
}
export function ReviewStatusChip({ status }: { status: "pending" | "approved" | "rejected" }) {
  return (
    <Badge
      variant={
        status === "approved" ? "success" : status === "rejected" ? "destructive" : "warning"
      }
    >
      {status === "approved" && <CheckCircle2 className="mr-1 size-3" />}
      {status}
    </Badge>
  );
}
