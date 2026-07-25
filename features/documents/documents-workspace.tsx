"use client";

import { ArrowLeft, Filter, FolderOpen, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DocumentCard } from "@/components/documents";
import { RetryPanel } from "@/components/feedback";
import { DocumentSkeleton } from "@/components/feedback/skeletons";
import { ContentSection, PageLayout, Toolbar } from "@/components/layout/page-layout";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { useDebounce, useDocuments } from "@/src/hooks";
import type { APIDocumentSummary } from "@/src/services/document-review";

export function DocumentsWorkspace() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);
  const documentsQuery = useDocuments({
    page,
    pageSize: 8,
    search: debouncedSearch || undefined,
  });
  const documents = documentsQuery.data?.data ?? [];
  const pagination = documentsQuery.data?.metadata.pagination;

  return (
    <PageLayout
      title="Documents"
      description="A secure workspace for every source document."
      actions={
        <Link
          href="/dashboard"
          className="bg-primary text-primary-foreground inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold hover:brightness-95"
        >
          <ArrowLeft className="size-4" />
          Back to dashboard
        </Link>
      }
      toolbar={
        <Toolbar>
          <div className="relative min-w-0 flex-1 sm:max-w-sm">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className="pl-9"
              placeholder="Search documents..."
              aria-label="Search Documents"
            />
          </div>
          <Button variant="outline">
            <Filter className="size-4" />
            Filters
          </Button>
          <div className="text-muted-foreground ml-auto text-xs">
            {pagination ? `${pagination.total} documents` : "Loading documents"}
          </div>
        </Toolbar>
      }
    >
      <ContentSection
        title="All documents"
        description="Documents are loaded from the Ledgerly review API."
      >
        {documentsQuery.isLoading ? (
          <div className="grid gap-3 md:grid-cols-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <DocumentSkeleton key={index} />
            ))}
          </div>
        ) : documentsQuery.isError ? (
          <RetryPanel
            description={documentsQuery.error.message}
            onRetry={() => void documentsQuery.refetch()}
          />
        ) : documents.length ? (
          <>
            <div className="grid gap-3 md:grid-cols-2">
              {documents.map((document) => (
                <DocumentCard
                  key={document.id}
                  document={toDocumentItem(document)}
                  onSelect={() => window.location.assign(`/review?document=${document.id}`)}
                />
              ))}
            </div>
            {pagination && pagination.total_pages > 1 ? (
              <div className="mt-5 border-t pt-4">
                <Pagination
                  page={pagination.page}
                  pages={pagination.total_pages}
                  onPageChange={setPage}
                />
              </div>
            ) : null}
          </>
        ) : (
          <EmptyState
            icon={FolderOpen}
            title="No documents found"
            description="Upload a document or adjust the current filters."
          />
        )}
      </ContentSection>
    </PageLayout>
  );
}

function toDocumentItem(document: APIDocumentSummary) {
  const status = {
    pending: "processing",
    queued: "processing",
    processing: "processing",
    processed: document.review_status === "needs_review" ? "review" : "ready",
    failed: "error",
  } as const;
  return {
    id: document.id,
    name: document.display_name,
    type: formatDocumentType(document.document_type),
    pages: document.page_count,
    status: status[document.processing_status],
    updatedAt: new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
      new Date(document.updated_at),
    ),
  };
}

function formatDocumentType(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (character) => character.toUpperCase());
}
