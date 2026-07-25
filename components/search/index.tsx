"use client";

import { Clock3, Filter, Search, X } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export interface GenericSearchResult {
  id: string;
  title: string;
  description: string;
  category: string;
}
export function GlobalSearch({
  value,
  onChange,
  placeholder = "Search...",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="pr-9 pl-9"
        placeholder={placeholder}
      />
      {value && (
        <button
          onClick={() => onChange("")}
          className="text-muted-foreground absolute top-1/2 right-2 -translate-y-1/2 rounded p-1"
          aria-label="Clear search"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
export function SearchDialog({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[10vh]"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="bg-popover w-full max-w-[36rem] rounded-xl border shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
export function SearchResults({
  results,
  renderResult,
}: {
  results: GenericSearchResult[];
  renderResult?: (result: GenericSearchResult) => React.ReactNode;
}) {
  const groups = useMemo(() => Object.groupBy(results, (result) => result.category), [results]);
  return (
    <div className="space-y-3">
      {Object.entries(groups).map(
        ([category, items]) =>
          items && (
            <section key={category}>
              <h3 className="text-muted-foreground mb-1 px-2 text-[10px] font-semibold tracking-wide uppercase">
                {category}
              </h3>
              <div className="space-y-1">
                {items.map(
                  (result) =>
                    renderResult?.(result) ?? <SearchResultCard key={result.id} result={result} />,
                )}
              </div>
            </section>
          ),
      )}
    </div>
  );
}
export function SearchResultCard({
  result,
  onClick,
}: {
  result: GenericSearchResult;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="hover:bg-muted flex w-full items-center gap-3 rounded-lg p-3 text-left"
    >
      <span className="bg-secondary flex size-8 items-center justify-center rounded-lg">
        <Search className="size-4" />
      </span>
      <span>
        <span className="block text-sm font-semibold">{result.title}</span>
        <span className="text-muted-foreground block text-xs">{result.description}</span>
      </span>
      <span className="text-muted-foreground ml-auto text-[10px]">{result.category}</span>
    </button>
  );
}
export function SearchFilter({
  label,
  active,
  onClick,
}: {
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <Button variant={active ? "secondary" : "outline"} size="sm" onClick={onClick}>
      <Filter className="size-3.5" />
      {label}
    </Button>
  );
}
export function RecentSearches({
  searches,
  onSelect,
}: {
  searches: string[];
  onSelect?: (search: string) => void;
}) {
  return (
    <Card className="p-3">
      <p className="text-muted-foreground px-2 py-1 text-[10px] font-semibold tracking-wide uppercase">
        Recent searches
      </p>
      {searches.map((search) => (
        <button
          key={search}
          onClick={() => onSelect?.(search)}
          className="hover:bg-muted flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm"
        >
          <Clock3 className="text-muted-foreground size-3.5" />
          {search}
        </button>
      ))}
    </Card>
  );
}
