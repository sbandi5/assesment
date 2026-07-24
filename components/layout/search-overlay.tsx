"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  Bot,
  CheckSquare2,
  FileStack,
  FolderOpen,
  MessageSquare,
  Search,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { searchResults } from "@/features/shared/api/navigation-data";

const categoryIcons = {
  Returns: FileStack,
  Clients: UserRound,
  Documents: FolderOpen,
  Tasks: CheckSquare2,
  Messages: MessageSquare,
  "AI Suggestions": Bot,
};

export function SearchOverlay({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(true);
      }
      if (event.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onOpenChange]);
  const filtered = useMemo(
    () =>
      searchResults.filter((item) =>
        `${item.title} ${item.description} ${item.category}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [query],
  );
  const grouped = Object.groupBy(filtered, (item) => item.category);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center bg-black/45 px-4 pt-[10vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={() => onOpenChange(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Global search"
            initial={{ opacity: 0, scale: 0.98, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -6 }}
            transition={{ duration: 0.16 }}
            className="bg-popover w-full max-w-2xl overflow-hidden rounded-2xl border shadow-2xl"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="flex h-14 items-center gap-3 border-b px-4">
              <Search className="text-muted-foreground size-5" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search returns, clients, documents, tasks..."
                className="placeholder:text-muted-foreground h-full flex-1 bg-transparent text-sm outline-none"
                aria-label="Search query"
              />
              <button
                onClick={() => onOpenChange(false)}
                className="text-muted-foreground hover:bg-muted rounded-md p-1.5"
                aria-label="Close search"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="max-h-[62vh] overflow-y-auto p-2">
              {filtered.length ? (
                Object.entries(grouped).map(
                  ([category, items]) =>
                    items && (
                      <div key={category} className="mb-2">
                        <p className="text-muted-foreground px-2 py-2 text-[10px] font-semibold tracking-[0.14em] uppercase">
                          {category}
                        </p>
                        {items.map((item) => {
                          const Icon = categoryIcons[item.category];
                          return (
                            <Link
                              key={item.id}
                              href={item.href}
                              onClick={() => onOpenChange(false)}
                              className="hover:bg-muted flex items-center gap-3 rounded-xl px-3 py-2.5"
                            >
                              <span className="bg-secondary text-secondary-foreground flex size-8 items-center justify-center rounded-lg">
                                <Icon className="size-4" />
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold">
                                  {item.title}
                                </span>
                                <span className="text-muted-foreground block truncate text-xs">
                                  {item.description}
                                </span>
                              </span>
                              <span className="text-muted-foreground ml-auto text-[10px]">↵</span>
                            </Link>
                          );
                        })}
                      </div>
                    ),
                )
              ) : (
                <div className="flex min-h-40 flex-col items-center justify-center text-center">
                  <Search className="text-muted-foreground mb-3 size-6" />
                  <p className="text-sm font-semibold">No results found</p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    Try a client name, document, or task.
                  </p>
                </div>
              )}
            </div>
            <div className="bg-muted/35 text-muted-foreground flex items-center gap-4 border-t px-4 py-2.5 text-[10px]">
              <span>↑↓ Navigate</span>
              <span>↵ Open</span>
              <span>esc Close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
