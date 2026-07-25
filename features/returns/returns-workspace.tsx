"use client";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  CircleDollarSign,
  ClipboardCheck,
  Clock3,
  FilePlus2,
  Files,
  MoreHorizontal,
  Search,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { MetricCard } from "@/components/cards";
import { NoReturns } from "@/components/feedback";
import { ContentContainer } from "@/components/layout/content-container";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { returnRecords, type ReturnRecord, type ReturnWorkspaceStatus } from "./returns-data";

type SortKey =
  | "id"
  | "client"
  | "taxYear"
  | "type"
  | "status"
  | "progress"
  | "preparer"
  | "reviewer"
  | "dueDate"
  | "updatedAt";

type Filters = {
  status: string;
  taxYear: string;
  type: string;
  preparer: string;
  reviewer: string;
  dueDate: string;
};

const initialFilters: Filters = {
  status: "all",
  taxYear: "all",
  type: "all",
  preparer: "all",
  reviewer: "all",
  dueDate: "all",
};

const statusMap: Record<ReturnWorkspaceStatus, Parameters<typeof StatusBadge>[0]["status"]> = {
  intake: "intake",
  in_preparation: "in_preparation",
  awaiting_review: "ready_for_review",
  ready_to_file: "ready_for_review",
  completed: "filed",
};

const statusLabels: Record<ReturnWorkspaceStatus, string> = {
  intake: "Intake",
  in_preparation: "In preparation",
  awaiting_review: "Awaiting review",
  ready_to_file: "Ready to file",
  completed: "Completed",
};

export function ReturnsWorkspace() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(initialFilters);
  const [sort, setSort] = useState<{ key: SortKey; direction: "asc" | "desc" }>({
    key: "updatedAt",
    direction: "asc",
  });
  const [page, setPage] = useState(1);
  const pageSize = 6;

  useEffect(() => {
    const timeout = window.setTimeout(() => setLoading(false), 500);
    return () => window.clearTimeout(timeout);
  }, []);

  const filteredReturns = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const records = returnRecords.filter((record) => {
      const matchesQuery =
        !normalizedQuery ||
        `${record.id} ${record.client} ${record.preparer} ${record.reviewer}`
          .toLowerCase()
          .includes(normalizedQuery);
      return (
        matchesQuery &&
        (filters.status === "all" || record.status === filters.status) &&
        (filters.taxYear === "all" || String(record.taxYear) === filters.taxYear) &&
        (filters.type === "all" || record.type === filters.type) &&
        (filters.preparer === "all" || record.preparer === filters.preparer) &&
        (filters.reviewer === "all" || record.reviewer === filters.reviewer) &&
        (filters.dueDate === "all" || record.dueDate.startsWith(filters.dueDate))
      );
    });
    return [...records].sort((left, right) => {
      const leftValue = left[sort.key];
      const rightValue = right[sort.key];
      const result =
        typeof leftValue === "number" && typeof rightValue === "number"
          ? leftValue - rightValue
          : String(leftValue).localeCompare(String(rightValue));
      return sort.direction === "asc" ? result : -result;
    });
  }, [filters, query, sort]);

  const pages = Math.max(1, Math.ceil(filteredReturns.length / pageSize));
  const pageRows = filteredReturns.slice((page - 1) * pageSize, page * pageSize);

  const updateFilter = (key: keyof Filters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const updateSort = (key: SortKey) => {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  };

  const openReturn = (record: ReturnRecord) => router.push(`/returns/${record.id}`);

  return (
    <ContentContainer className="max-w-[1680px] space-y-6">
      <PageHeader
        eyebrow="Tax operations"
        title="Tax returns"
        description="Prepare, review, and file every return from one coordinated workspace."
        actions={
          <Button>
            <FilePlus2 className="size-4" />
            New return
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <MetricCard label="Total returns" value="12" icon={Files} detail="Across 2023–2024" />
        <MetricCard label="In preparation" value="3" icon={Clock3} detail="2 due this month" />
        <MetricCard
          label="Awaiting review"
          value="2"
          icon={ClipboardCheck}
          detail="1 high priority"
        />
        <MetricCard
          label="Ready to file"
          value="2"
          icon={CircleDollarSign}
          detail="Approval complete"
        />
        <MetricCard label="Completed" value="3" icon={CheckCircle2} detail="Current selection" />
      </div>

      <section className="bg-card overflow-hidden rounded-xl border shadow-[var(--shadow-sm)]">
        <div className="space-y-3 border-b p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <label className="relative block flex-1 lg:max-w-sm">
              <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
                placeholder="Search returns, clients, or team"
                className="pl-9"
                aria-label="Search tax returns"
              />
            </label>
            <div className="text-muted-foreground flex items-center justify-between gap-3 text-xs">
              <span>{filteredReturns.length} returns</span>
              {Object.values(filters).some((value) => value !== "all") ? (
                <Button variant="ghost" size="sm" onClick={() => setFilters(initialFilters)}>
                  Clear filters
                </Button>
              ) : null}
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <FilterSelect
              label="Status"
              value={filters.status}
              onChange={(value) => updateFilter("status", value)}
              options={[
                ["all", "All statuses"],
                ["intake", "Intake"],
                ["in_preparation", "In preparation"],
                ["awaiting_review", "Awaiting review"],
                ["ready_to_file", "Ready to file"],
                ["completed", "Completed"],
              ]}
            />
            <FilterSelect
              label="Tax year"
              value={filters.taxYear}
              onChange={(value) => updateFilter("taxYear", value)}
              options={[
                ["all", "All tax years"],
                ["2024", "2024"],
                ["2023", "2023"],
              ]}
            />
            <FilterSelect
              label="Return type"
              value={filters.type}
              onChange={(value) => updateFilter("type", value)}
              options={[
                ["all", "All return types"],
                ["Individual · 1040", "Individual · 1040"],
                ["S Corporation · 1120-S", "S Corporation · 1120-S"],
                ["Partnership · 1065", "Partnership · 1065"],
              ]}
            />
            <FilterSelect
              label="Preparer"
              value={filters.preparer}
              onChange={(value) => updateFilter("preparer", value)}
              options={[
                ["all", "All preparers"],
                ["Maya Chen", "Maya Chen"],
                ["Ethan Patel", "Ethan Patel"],
                ["Avery Thompson", "Avery Thompson"],
              ]}
            />
            <FilterSelect
              label="Reviewer"
              value={filters.reviewer}
              onChange={(value) => updateFilter("reviewer", value)}
              options={[
                ["all", "All reviewers"],
                ["Daniel Brooks", "Daniel Brooks"],
                ["Nora Williams", "Nora Williams"],
              ]}
            />
            <FilterSelect
              label="Due date"
              value={filters.dueDate}
              onChange={(value) => updateFilter("dueDate", value)}
              options={[
                ["all", "All due dates"],
                ["2025-03", "March 2025"],
                ["2025-04", "April 2025"],
                ["2024-04", "April 2024"],
              ]}
            />
          </div>
        </div>

        <div className="max-w-full overflow-auto">
          <table className="w-full min-w-[1500px] text-sm">
            <thead className="bg-muted/80">
              <tr>
                <SortableHeader label="Return ID" sortKey="id" sort={sort} onSort={updateSort} />
                <SortableHeader label="Client" sortKey="client" sort={sort} onSort={updateSort} />
                <SortableHeader
                  label="Tax year"
                  sortKey="taxYear"
                  sort={sort}
                  onSort={updateSort}
                />
                <SortableHeader
                  label="Return type"
                  sortKey="type"
                  sort={sort}
                  onSort={updateSort}
                />
                <SortableHeader label="Status" sortKey="status" sort={sort} onSort={updateSort} />
                <SortableHeader
                  label="Workflow progress"
                  sortKey="progress"
                  sort={sort}
                  onSort={updateSort}
                />
                <SortableHeader
                  label="Preparer"
                  sortKey="preparer"
                  sort={sort}
                  onSort={updateSort}
                />
                <SortableHeader
                  label="Reviewer"
                  sortKey="reviewer"
                  sort={sort}
                  onSort={updateSort}
                />
                <SortableHeader
                  label="Due date"
                  sortKey="dueDate"
                  sort={sort}
                  onSort={updateSort}
                />
                <SortableHeader
                  label="Last updated"
                  sortKey="updatedAt"
                  sort={sort}
                  onSort={updateSort}
                />
                <th className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold tracking-wide uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <ReturnsTableSkeleton />
              ) : pageRows.length ? (
                pageRows.map((record) => (
                  <ReturnRow key={record.id} record={record} onOpen={() => openReturn(record)} />
                ))
              ) : (
                <tr>
                  <td colSpan={11} className="p-5">
                    <NoReturns />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t px-4 py-3">
          <Pagination
            page={Math.min(page, pages)}
            pages={pages}
            onPageChange={(nextPage) => setPage(nextPage)}
          />
        </div>
      </section>
    </ContentContainer>
  );
}

function ReturnRow({ record, onOpen }: { record: ReturnRecord; onOpen(): void }) {
  return (
    <tr
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      }}
      className="hover:bg-muted/40 focus-visible:ring-ring cursor-pointer border-t outline-none focus-visible:ring-2 focus-visible:ring-inset"
      aria-label={`Open ${record.id} for ${record.client}`}
    >
      <td className="text-primary px-4 py-3.5 font-mono text-xs font-semibold">{record.id}</td>
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <Avatar alt={record.client} fallback={record.clientInitials} className="size-8" />
          <span className="max-w-44 truncate font-medium">{record.client}</span>
        </div>
      </td>
      <td className="px-4 py-3.5 tabular-nums">{record.taxYear}</td>
      <td className="px-4 py-3.5">{record.type}</td>
      <td className="px-4 py-3.5">
        <div className="flex flex-col items-start gap-1">
          <StatusBadge status={statusMap[record.status]} />
          {record.status === "ready_to_file" ? (
            <span className="text-success text-[10px] font-semibold">Ready to file</span>
          ) : record.status === "awaiting_review" ? (
            <span className="text-info text-[10px] font-semibold">Awaiting review</span>
          ) : null}
        </div>
      </td>
      <td className="w-40 px-4 py-3.5">
        <Progress value={record.progress} />
        <span className="text-muted-foreground mt-1 block text-[10px]">
          {statusLabels[record.status]}
        </span>
      </td>
      <td className="px-4 py-3.5">
        <TeamCell name={record.preparer} initials={record.preparerInitials} />
      </td>
      <td className="px-4 py-3.5">
        <TeamCell name={record.reviewer} initials={record.reviewerInitials} />
      </td>
      <td className="px-4 py-3.5 whitespace-nowrap">{record.dueDateLabel}</td>
      <td className="text-muted-foreground px-4 py-3.5 whitespace-nowrap">{record.updatedAt}</td>
      <td className="px-4 py-3.5 text-right">
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          onClick={(event) => {
            event.stopPropagation();
            onOpen();
          }}
          aria-label={`Open actions for ${record.id}`}
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </td>
    </tr>
  );
}

function TeamCell({ name, initials }: { name: string; initials: string }) {
  return (
    <div className="flex items-center gap-2">
      <Avatar alt={name} fallback={initials} className="size-7 text-[10px]" />
      <span className="text-xs whitespace-nowrap">{name}</span>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange(value: string): void;
  options: Array<[string, string]>;
}) {
  return (
    <label>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="bg-card focus:border-ring h-9 w-full rounded-lg border px-2.5 text-xs outline-none"
        aria-label={label}
      >
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}

function SortableHeader({
  label,
  sortKey,
  sort,
  onSort,
}: {
  label: string;
  sortKey: SortKey;
  sort: { key: SortKey; direction: "asc" | "desc" };
  onSort(key: SortKey): void;
}) {
  const active = sort.key === sortKey;
  return (
    <th className="px-4 py-3 text-left">
      <button
        onClick={() => onSort(sortKey)}
        className="text-muted-foreground hover:text-foreground focus-visible:ring-ring flex items-center gap-1 text-xs font-semibold tracking-wide uppercase outline-none focus-visible:ring-2"
        aria-label={`Sort by ${label}`}
      >
        {label}
        {!active ? (
          <ArrowUpDown className="size-3" />
        ) : sort.direction === "asc" ? (
          <ArrowUp className="size-3" />
        ) : (
          <ArrowDown className="size-3" />
        )}
      </button>
    </th>
  );
}

function ReturnsTableSkeleton() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, row) => (
        <tr key={row} className="border-t">
          {Array.from({ length: 11 }).map((__, column) => (
            <td key={column} className="px-4 py-4">
              <Skeleton className={cn("h-4", column === 5 ? "w-32" : "w-20")} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
