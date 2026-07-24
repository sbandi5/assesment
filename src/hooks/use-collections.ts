"use client";

import { useMemo, useState } from "react";
import { useDebounce } from "./use-debounce";

export function usePagination(initialPage = 1, initialPageSize = 20) {
  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);
  return {
    page,
    pageSize,
    setPage,
    setPageSize: (value: number) => {
      setPageSize(value);
      setPage(1);
    },
    next: () => setPage((value) => value + 1),
    previous: () => setPage((value) => Math.max(1, value - 1)),
  };
}

export function useSorting<TField extends string>(initialField: TField, initialDescending = false) {
  const [field, setField] = useState(initialField);
  const [descending, setDescending] = useState(initialDescending);
  return {
    field,
    descending,
    setSorting: (nextField: TField) => {
      if (nextField === field) setDescending((value) => !value);
      else {
        setField(nextField);
        setDescending(false);
      }
    },
  };
}

export function useSelection<T extends string | number>() {
  const [selected, setSelected] = useState<Set<T>>(new Set());
  return {
    selected,
    isSelected: (id: T) => selected.has(id),
    toggle: (id: T) =>
      setSelected((current) => {
        const next = new Set(current);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      }),
    clear: () => setSelected(new Set()),
    selectAll: (ids: T[]) => setSelected(new Set(ids)),
  };
}

export function useSearch<T>(
  items: T[],
  query: string,
  getSearchText: (item: T) => string,
  delay = 200,
) {
  const debouncedQuery = useDebounce(query, delay);
  return useMemo(() => {
    const normalized = debouncedQuery.trim().toLocaleLowerCase();
    if (!normalized) return items;
    return items.filter((item) => getSearchText(item).toLocaleLowerCase().includes(normalized));
  }, [debouncedQuery, getSearchText, items]);
}
