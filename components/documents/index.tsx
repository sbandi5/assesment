"use client";

import { ChevronLeft, ChevronRight, FileText, History, Minus, Plus, RotateCw } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface DocumentItem {
  id: string;
  name: string;
  type: string;
  size?: string;
  pages?: number;
  status?: "processing" | "ready" | "review" | "error";
  updatedAt?: string;
}
export function DocumentCard({
  document,
  selected,
  onSelect,
}: {
  document: DocumentItem;
  selected?: boolean;
  onSelect?: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        "bg-card hover:border-primary/40 flex w-full items-center gap-3 rounded-xl border p-4 text-left shadow-sm",
        selected && "border-primary ring-primary/10 ring-2",
      )}
    >
      <DocumentThumbnail name={document.name} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{document.name}</p>
        <p className="text-muted-foreground mt-1 text-xs">
          {document.type}
          {document.size && ` · ${document.size}`}
          {document.pages && ` · ${document.pages} pages`}
        </p>
      </div>
      {document.status && <DocumentStatusBadge status={document.status} />}
    </button>
  );
}
export function DocumentList({
  documents,
  selectedId,
  onSelect,
}: {
  documents: DocumentItem[];
  selectedId?: string;
  onSelect?: (document: DocumentItem) => void;
}) {
  return (
    <div className="space-y-2">
      {documents.map((document) => (
        <DocumentCard
          key={document.id}
          document={document}
          selected={selectedId === document.id}
          onSelect={() => onSelect?.(document)}
        />
      ))}
    </div>
  );
}
export function DocumentThumbnail({ name, className }: { name: string; className?: string }) {
  return (
    <div
      className={cn(
        "bg-muted text-muted-foreground flex aspect-[3/4] w-12 shrink-0 items-center justify-center rounded-md border",
        className,
      )}
      aria-label={`Thumbnail for ${name}`}
    >
      <FileText className="size-5" />
    </div>
  );
}
export function DocumentPreview({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex min-h-[520px] items-center justify-center overflow-auto rounded-xl border bg-[#e7e9e8] p-8 dark:bg-[#090d0b]",
        className,
      )}
    >
      {children ?? <PDFPlaceholderViewer />}
    </div>
  );
}
export function PDFPlaceholderViewer({ title = "Document preview" }: { title?: string }) {
  return (
    <div className="flex aspect-[8.5/11] w-full max-w-md flex-col rounded-sm bg-white p-10 text-slate-800 shadow-xl">
      <div className="h-5 w-2/3 rounded bg-slate-200" />
      <div className="mt-8 space-y-3">
        {Array.from({ length: 12 }).map((_, index) => (
          <div
            key={index}
            className={cn("h-2 rounded bg-slate-100", index % 4 === 3 ? "w-3/5" : "w-full")}
          />
        ))}
      </div>
      <p className="mt-auto text-center text-xs text-slate-400">{title}</p>
    </div>
  );
}
export function PageThumbnail({
  page,
  active,
  onClick,
}: {
  page: number;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "bg-card w-20 rounded-lg border p-2",
        active && "border-primary ring-primary/15 ring-2",
      )}
    >
      <div className="bg-muted aspect-[3/4] rounded" />
      <span className="text-muted-foreground mt-1 block text-center text-[10px]">Page {page}</span>
    </button>
  );
}
export function PageNavigator({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="icon"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft className="size-4" />
      </Button>
      <span className="min-w-20 text-center text-xs font-medium">
        {page} / {pages}
      </span>
      <Button
        variant="ghost"
        size="icon"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
        aria-label="Next page"
      >
        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
}
export function ZoomToolbar({
  zoom,
  onZoomChange,
}: {
  zoom: number;
  onZoomChange: (zoom: number) => void;
}) {
  return (
    <div className="bg-card flex items-center gap-1 rounded-lg border p-1">
      <Button
        variant="ghost"
        size="icon"
        className="size-8"
        onClick={() => onZoomChange(Math.max(25, zoom - 10))}
        aria-label="Zoom out"
      >
        <Minus className="size-4" />
      </Button>
      <span className="w-12 text-center text-xs tabular-nums">{zoom}%</span>
      <Button
        variant="ghost"
        size="icon"
        className="size-8"
        onClick={() => onZoomChange(Math.min(200, zoom + 10))}
        aria-label="Zoom in"
      >
        <Plus className="size-4" />
      </Button>
      <Button variant="ghost" size="icon" className="size-8" aria-label="Rotate document">
        <RotateCw className="size-4" />
      </Button>
    </div>
  );
}
export function AnnotationLayer({ children }: { children?: React.ReactNode }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-label="Document annotations">
      {children}
    </div>
  );
}
export function HighlightOverlay({
  x,
  y,
  width,
  height,
  label,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  label?: string;
}) {
  return (
    <div
      className="absolute border-2 border-yellow-500 bg-yellow-300/30"
      style={{ left: `${x}%`, top: `${y}%`, width: `${width}%`, height: `${height}%` }}
    >
      {label && (
        <span className="absolute -top-6 left-0 rounded bg-yellow-500 px-1.5 py-0.5 text-[10px] text-black">
          {label}
        </span>
      )}
    </div>
  );
}
export function BoundingBoxOverlay(props: React.ComponentProps<typeof HighlightOverlay>) {
  return (
    <div className="[&>div]:border-info [&>div]:bg-info/10">
      <HighlightOverlay {...props} />
    </div>
  );
}
export function MetadataPanel({ metadata }: { metadata: Record<string, string> }) {
  return (
    <Card className="p-4">
      <h3 className="text-sm font-semibold">Metadata</h3>
      <dl className="mt-4 space-y-3">
        {Object.entries(metadata).map(([key, value]) => (
          <div key={key} className="flex justify-between gap-4 text-xs">
            <dt className="text-muted-foreground">{key}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
export function VersionHistory({
  versions,
}: {
  versions: { id: string; label: string; date: string; current?: boolean }[];
}) {
  return (
    <div className="space-y-3">
      {versions.map((version) => (
        <div key={version.id} className="flex gap-3">
          <span className="bg-secondary flex size-8 items-center justify-center rounded-full">
            <History className="size-4" />
          </span>
          <div>
            <p className="text-sm font-medium">
              {version.label}
              {version.current && (
                <Badge variant="success" className="ml-2">
                  Current
                </Badge>
              )}
            </p>
            <p className="text-muted-foreground text-xs">{version.date}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
export function DocumentStatusBadge({ status }: { status: NonNullable<DocumentItem["status"]> }) {
  const variants = {
    processing: "info",
    ready: "success",
    review: "warning",
    error: "destructive",
  } as const;
  return <Badge variant={variants[status]}>{status}</Badge>;
}
export function DocumentViewerDemo() {
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <PageNavigator page={page} pages={8} onChange={setPage} />
        <ZoomToolbar zoom={zoom} onZoomChange={setZoom} />
      </div>
      <DocumentPreview>
        <div style={{ transform: `scale(${zoom / 100})` }} className="transition-transform">
          <PDFPlaceholderViewer title={`Page ${page}`} />
        </div>
      </DocumentPreview>
    </div>
  );
}
