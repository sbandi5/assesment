"use client";

import {
  Bot,
  CheckSquare2,
  Clock3,
  FileStack,
  FolderOpen,
  MessageSquare,
  Search,
  Sparkles,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/src/hooks";
import { useSearchStore } from "@/src/stores";
import {
  searchRecords,
  searchResultTypes,
  suggestedSearches,
  type SearchResultRecord,
  type SearchResultType,
} from "./search-data";
import { cn } from "@/lib/utils";

const typeIcons = {
  Clients: UserRound,
  "Tax returns": FileStack,
  Documents: FolderOpen,
  Tasks: CheckSquare2,
  Messages: MessageSquare,
  "AI recommendations": Bot,
};

export function SearchExperience({
  compact = false,
  onNavigate,
}: {
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const query = useSearchStore((state) => state.query);
  const setQuery = useSearchStore((state) => state.setQuery);
  const recentQueries = useSearchStore((state) => state.recentQueries);
  const remember = useSearchStore((state) => state.remember);
  const [typeFilter, setTypeFilter] = useState<"All" | SearchResultType>("All");
  const [activeIndex, setActiveIndex] = useState(0);
  const debouncedQuery = useDebounce(query, 220);
  const router = useRouter();
  const loading = query.trim() !== debouncedQuery.trim();

  const results = useMemo(() => {
    const needle = debouncedQuery.trim().toLowerCase();
    return searchRecords.filter((record) => {
      const matchesType = typeFilter === "All" || record.type === typeFilter;
      if (!matchesType) return false;
      if (!needle) return compact ? false : true;
      return [
        record.title,
        record.description,
        record.client,
        record.taxReturn,
        record.status,
        ...record.keywords,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [compact, debouncedQuery, typeFilter]);

  const groupedResults = useMemo(() => Object.groupBy(results, (result) => result.type), [results]);
  const safeActiveIndex = Math.min(activeIndex, Math.max(0, results.length - 1));

  const navigateTo = (result: SearchResultRecord) => {
    if (query.trim()) remember(query.trim());
    onNavigate?.();
    router.push(result.href);
  };

  useEffect(() => {
    const handleKeyboard = (event: KeyboardEvent) => {
      if (!results.length) return;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((index) => (index + 1) % results.length);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((index) => (index - 1 + results.length) % results.length);
      } else if (event.key === "Enter") {
        event.preventDefault();
        navigateTo(results[safeActiveIndex]);
      }
    };
    window.addEventListener("keydown", handleKeyboard);
    return () => window.removeEventListener("keydown", handleKeyboard);
  });

  const selectSearch = (value: string) => {
    setQuery(value);
    setActiveIndex(0);
  };

  return (
    <div className={cn("flex min-h-0 flex-col", compact && "max-h-[72vh]")}>
      <div className="flex h-14 shrink-0 items-center gap-3 border-b px-4">
        <Search className="text-muted-foreground size-5" />
        <input
          autoFocus={compact}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          placeholder="Search clients, returns, documents, tasks, messages..."
          className="placeholder:text-muted-foreground h-full min-w-0 flex-1 bg-transparent text-sm outline-none"
          aria-label="Search everything"
          role="combobox"
          aria-expanded={Boolean(query)}
          aria-controls="global-search-results"
        />
        {query ? (
          <Button variant="ghost" size="sm" onClick={() => selectSearch("")}>
            Clear
          </Button>
        ) : (
          <kbd className="bg-muted text-muted-foreground hidden rounded border px-2 py-1 text-[10px] sm:block">
            ESC
          </kbd>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto border-b px-4 py-3" aria-label="Search filters">
        {searchResultTypes.map((type) => (
          <button
            key={type}
            onClick={() => {
              setTypeFilter(type);
              setActiveIndex(0);
            }}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
              typeFilter === type
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card hover:bg-muted",
            )}
          >
            {type}
          </button>
        ))}
      </div>

      <div id="global-search-results" className="min-h-0 flex-1 overflow-y-auto p-3">
        {loading ? (
          <SearchLoading />
        ) : !query.trim() ? (
          <SearchDiscovery
            recentQueries={recentQueries}
            onSelect={selectSearch}
            compact={compact}
          />
        ) : results.length ? (
          <div className="space-y-5">
            {Object.entries(groupedResults).map(([type, items]) =>
              items ? (
                <section key={type} aria-labelledby={`search-group-${type}`}>
                  <div className="mb-1.5 flex items-center justify-between px-2">
                    <h2
                      id={`search-group-${type}`}
                      className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase"
                    >
                      {type}
                    </h2>
                    <span className="text-muted-foreground text-[10px]">{items.length}</span>
                  </div>
                  <div className="space-y-1">
                    {items.map((result) => {
                      const globalIndex = results.indexOf(result);
                      return (
                        <SearchResultRow
                          key={result.id}
                          result={result}
                          query={debouncedQuery}
                          active={globalIndex === safeActiveIndex}
                          compact={compact}
                          onMouseEnter={() => setActiveIndex(globalIndex)}
                          onClick={() => {
                            if (query.trim()) remember(query.trim());
                            onNavigate?.();
                          }}
                        />
                      );
                    })}
                  </div>
                </section>
              ) : null,
            )}
          </div>
        ) : (
          <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
            <span className="bg-muted mb-4 flex size-12 items-center justify-center rounded-full">
              <Search className="text-muted-foreground size-5" />
            </span>
            <h2 className="font-semibold">No results for “{debouncedQuery}”</h2>
            <p className="text-muted-foreground mt-1 max-w-sm text-sm">
              Try a client name, form number, document title, or remove the active filter.
            </p>
          </div>
        )}
      </div>

      {compact && (
        <div className="bg-muted/30 text-muted-foreground flex shrink-0 items-center gap-4 border-t px-4 py-2.5 text-[10px]">
          <span>↑↓ Navigate</span>
          <span>↵ Open</span>
          <span>esc Close</span>
          <Link href="/search" onClick={onNavigate} className="text-primary ml-auto font-semibold">
            Advanced search
          </Link>
        </div>
      )}
    </div>
  );
}

function SearchResultRow({
  result,
  query,
  active,
  compact,
  onMouseEnter,
  onClick,
}: {
  result: SearchResultRecord;
  query: string;
  active: boolean;
  compact: boolean;
  onMouseEnter: () => void;
  onClick: () => void;
}) {
  const Icon = typeIcons[result.type];
  return (
    <Link
      href={result.href}
      onMouseEnter={onMouseEnter}
      onClick={onClick}
      className={cn(
        "group flex gap-3 rounded-xl border border-transparent p-3 outline-none",
        active && "bg-muted border-border",
      )}
    >
      <span className="bg-secondary text-secondary-foreground mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg">
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold">
            <Highlight text={result.title} query={query} />
          </span>
          <Badge variant="outline" className="px-2 py-0.5 text-[10px]">
            {result.type}
          </Badge>
        </span>
        <span className="text-muted-foreground mt-0.5 block text-xs leading-5">
          <Highlight text={result.description} query={query} />
        </span>
        {!compact && (
          <span className="text-muted-foreground mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
            {result.client && <span>Client: {result.client}</span>}
            {result.taxReturn && <span>Return: {result.taxReturn}</span>}
            <span>Status: {result.status}</span>
            <span>Updated {result.updated}</span>
          </span>
        )}
      </span>
      <span className="text-muted-foreground mt-1 shrink-0 text-[10px]">
        {compact ? "↵" : result.updated}
      </span>
    </Link>
  );
}

function SearchDiscovery({
  recentQueries,
  onSelect,
  compact,
}: {
  recentQueries: string[];
  onSelect: (query: string) => void;
  compact: boolean;
}) {
  const history = recentQueries.length
    ? recentQueries
    : ["Summit Ridge", "2025 Form 1065", "payroll variance"];
  return (
    <div className={cn("grid gap-5", !compact && "md:grid-cols-2")}>
      <section>
        <p className="text-muted-foreground px-2 py-2 text-[10px] font-semibold tracking-[0.14em] uppercase">
          Search history
        </p>
        <div className="space-y-1">
          {history.map((item) => (
            <button
              key={item}
              onClick={() => onSelect(item)}
              className="hover:bg-muted flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm"
            >
              <Clock3 className="text-muted-foreground size-4" />
              {item}
            </button>
          ))}
        </div>
      </section>
      <section>
        <p className="text-muted-foreground px-2 py-2 text-[10px] font-semibold tracking-[0.14em] uppercase">
          Suggested searches
        </p>
        <div className="space-y-1">
          {suggestedSearches.map((item) => (
            <button
              key={item}
              onClick={() => onSelect(item)}
              className="hover:bg-muted flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm"
            >
              <Sparkles className="text-primary size-4" />
              {item}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function SearchLoading() {
  return (
    <div className="space-y-3 p-2" role="status" aria-label="Searching">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex gap-3 rounded-xl p-2">
          <Skeleton className="size-9 shrink-0" />
          <div className="flex-1">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="mt-2 h-3 w-4/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  const needle = query.trim();
  if (!needle) return text;
  const index = text.toLowerCase().indexOf(needle.toLowerCase());
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)}
      <mark className="bg-warning-soft text-foreground rounded px-0.5">
        {text.slice(index, index + needle.length)}
      </mark>
      {text.slice(index + needle.length)}
    </>
  );
}
