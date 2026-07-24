"use client";

import { AnimatePresence, motion } from "motion/react";
import { Bot, Check, FileText, Inbox, MessageSquare, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAppContext } from "./app-context";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const icons = { document: FileText, ai: Bot, return: Inbox, message: MessageSquare };

export function NotificationPanel({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { notifications, markNotificationRead, markAllRead } = useAppContext();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const visible = filter === "unread" ? notifications.filter((item) => item.unread) : notifications;
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            className="fixed inset-0 z-40 bg-black/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onOpenChange(false)}
            aria-label="Close notifications"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Notification center"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="bg-card fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l shadow-2xl"
          >
            <div className="flex h-16 items-center border-b px-5">
              <div>
                <h2 className="font-semibold">Notifications</h2>
                <p className="text-muted-foreground text-xs">
                  {notifications.filter((item) => item.unread).length} unread updates
                </p>
              </div>
              <button
                className="text-muted-foreground hover:bg-muted ml-auto rounded-lg p-2"
                onClick={() => onOpenChange(false)}
                aria-label="Close notification center"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex items-center gap-2 border-b px-5 py-3">
              <div className="bg-muted flex rounded-lg p-1">
                {(["all", "unread"] as const).map((item) => (
                  <button
                    key={item}
                    onClick={() => setFilter(item)}
                    className={cn(
                      "text-muted-foreground rounded-md px-3 py-1.5 text-xs font-semibold capitalize",
                      filter === item && "bg-card text-foreground shadow-sm",
                    )}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <Button variant="ghost" size="sm" className="ml-auto" onClick={markAllRead}>
                <Check className="size-3.5" />
                Mark all read
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {visible.map((item) => {
                const Icon = icons[item.type];
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => {
                      markNotificationRead(item.id);
                      onOpenChange(false);
                    }}
                    className="hover:bg-muted/60 relative flex gap-3 rounded-xl p-3"
                  >
                    {item.unread && (
                      <span className="bg-primary absolute top-4 right-3 size-2 rounded-full" />
                    )}
                    <span className="bg-secondary text-secondary-foreground flex size-9 shrink-0 items-center justify-center rounded-lg">
                      <Icon className="size-4" />
                    </span>
                    <span className="pr-5">
                      <span className="block text-sm font-semibold">{item.title}</span>
                      <span className="text-muted-foreground mt-0.5 block text-xs leading-5">
                        {item.description}
                      </span>
                      <span className="text-muted-foreground mt-1 block text-[10px] font-medium">
                        {item.timestamp} ago
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
