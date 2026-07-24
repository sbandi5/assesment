"use client";

import {
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  loading?: boolean;
  error?: string;
  emptyTitle?: string;
  searchable?: boolean;
  getRowId?: (row: TData) => string;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  loading,
  error,
  emptyTitle = "No results",
  searchable = true,
  getRowId,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [rowSelection, setRowSelection] = useState({});
  const [globalFilter, setGlobalFilter] = useState("");
  const [selectorOpen, setSelectorOpen] = useState(false);
  // TanStack Table intentionally exposes stable imperative methods.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    getRowId,
    state: { sorting, columnVisibility, columnFilters, rowSelection, globalFilter },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    columnResizeMode: "onChange",
    enableRowSelection: true,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });
  const selected = table.getFilteredSelectedRowModel().rows.length;
  return (
    <div className="bg-card overflow-hidden rounded-xl border shadow-[var(--shadow-sm)]">
      <TableToolbar
        search={globalFilter}
        onSearch={setGlobalFilter}
        searchable={searchable}
        selected={selected}
        onClearSelection={() => table.resetRowSelection()}
      >
        <div className="relative">
          <Button variant="outline" size="sm" onClick={() => setSelectorOpen((value) => !value)}>
            <SlidersHorizontal className="size-4" />
            Columns
          </Button>
          {selectorOpen && (
            <ColumnSelector
              columns={table.getAllLeafColumns().map((column) => ({
                id: column.id,
                visible: column.getIsVisible(),
                toggle: column.toggleVisibility,
              }))}
            />
          )}
        </div>
        <Button variant="outline" size="sm" aria-label="Export placeholder">
          <Download className="size-4" />
          Export
        </Button>
      </TableToolbar>
      <div className="max-w-full overflow-auto">
        <table className="w-full text-sm" style={{ minWidth: table.getTotalSize() }}>
          <thead className="bg-muted/90 sticky top-0 z-10 backdrop-blur">
            <tr>
              {table.getHeaderGroups()[0]?.headers.map((header) => (
                <th
                  key={header.id}
                  style={{ width: header.getSize() }}
                  className="text-muted-foreground relative h-11 border-b px-4 text-left text-xs font-semibold tracking-wide uppercase"
                >
                  <button
                    className="flex items-center gap-1"
                    onClick={header.column.getToggleSortingHandler()}
                    disabled={!header.column.getCanSort()}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                    {header.column.getIsSorted() && (
                      <ChevronDown
                        className={cn(
                          "size-3",
                          header.column.getIsSorted() === "asc" && "rotate-180",
                        )}
                      />
                    )}
                  </button>
                  {header.column.getCanResize() && (
                    <button
                      onMouseDown={header.getResizeHandler()}
                      onTouchStart={header.getResizeHandler()}
                      className="hover:bg-primary absolute top-0 right-0 h-full w-1 cursor-col-resize touch-none"
                      aria-label={`Resize ${header.id} column`}
                    />
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <TableSkeleton columns={columns.length} />
            ) : error ? (
              <tr>
                <td colSpan={columns.length}>
                  <ErrorTable message={error} />
                </td>
              </tr>
            ) : table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  className="hover:bg-muted/40 data-[state=selected]:bg-accent/60 border-b last:border-0"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      style={{ width: cell.column.getSize() }}
                      className="px-4 py-3.5"
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length}>
                  <EmptyTable title={emptyTitle} />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <TablePagination
        page={table.getState().pagination.pageIndex + 1}
        pages={table.getPageCount()}
        canPrevious={table.getCanPreviousPage()}
        canNext={table.getCanNextPage()}
        previous={table.previousPage}
        next={table.nextPage}
      />
    </div>
  );
}

export function TableToolbar({
  search,
  onSearch,
  searchable,
  selected,
  onClearSelection,
  children,
}: {
  search: string;
  onSearch: (value: string) => void;
  searchable: boolean;
  selected: number;
  onClearSelection: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-b p-3 sm:flex-row sm:items-center">
      {selected ? (
        <div className="flex flex-1 items-center gap-2 text-sm">
          <span className="font-semibold">{selected} selected</span>
          <Button variant="ghost" size="sm" onClick={onClearSelection}>
            Clear
          </Button>
          <Button size="sm">Bulk action</Button>
        </div>
      ) : searchable ? (
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            className="pl-9"
            placeholder="Search table..."
          />
        </div>
      ) : (
        <div className="flex-1" />
      )}
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}
export function ColumnSelector({
  columns,
}: {
  columns: { id: string; visible: boolean; toggle: (value?: boolean) => void }[];
}) {
  return (
    <div className="bg-popover absolute top-10 right-0 z-30 w-48 rounded-lg border p-2 shadow-lg">
      {columns.map((column) => (
        <label
          key={column.id}
          className="hover:bg-muted flex items-center gap-2 rounded-md px-2 py-1.5 text-sm capitalize"
        >
          <input
            type="checkbox"
            checked={column.visible}
            onChange={(event) => column.toggle(event.target.checked)}
          />
          {column.id}
        </label>
      ))}
    </div>
  );
}
export function FilterBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-muted/30 flex flex-wrap items-center gap-2 rounded-lg border p-3">
      {children}
    </div>
  );
}
export function TablePagination({
  page,
  pages,
  canPrevious,
  canNext,
  previous,
  next,
}: {
  page: number;
  pages: number;
  canPrevious: boolean;
  canNext: boolean;
  previous: () => void;
  next: () => void;
}) {
  return (
    <div className="flex items-center justify-between border-t px-4 py-3">
      <span className="text-muted-foreground text-xs">
        Page {page} of {Math.max(1, pages)}
      </span>
      <div className="flex gap-1">
        <Button
          variant="outline"
          size="icon"
          className="size-8"
          disabled={!canPrevious}
          onClick={previous}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="size-8"
          disabled={!canNext}
          onClick={next}
          aria-label="Next page"
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
export function EmptyTable({ title = "No data available" }: { title?: string }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center text-center">
      <p className="text-sm font-semibold">{title}</p>
      <p className="text-muted-foreground mt-1 text-xs">
        Adjust your search or filters and try again.
      </p>
    </div>
  );
}
export function ErrorTable({ message }: { message: string }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center text-center">
      <p className="text-destructive text-sm font-semibold">Unable to load table</p>
      <p className="text-muted-foreground mt-1 text-xs">{message}</p>
      <Button variant="outline" size="sm" className="mt-3">
        Retry
      </Button>
    </div>
  );
}
export function TableSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, row) => (
        <tr key={row}>
          {Array.from({ length: columns }).map((__, column) => (
            <td key={column} className="px-4 py-4">
              <Skeleton className="h-4 w-full" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
