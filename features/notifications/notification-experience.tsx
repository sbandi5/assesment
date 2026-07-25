"use client";

import {
  Bell,
  Bot,
  CalendarClock,
  Check,
  CheckSquare2,
  FileText,
  Inbox,
  MessageSquare,
  Settings,
  Sparkles,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNotificationStore } from "@/src/stores";
import type { AppNotification } from "@/src/types";
import { cn } from "@/lib/utils";

type NotificationType = NonNullable<AppNotification["type"]>;

const typeMetadata: Record<
  NotificationType,
  { label: string; icon: typeof Bell; className: string }
> = {
  document: { label: "Documents", icon: FileText, className: "bg-info-soft text-info" },
  "ai-review": { label: "AI reviews", icon: Bot, className: "bg-accent text-primary" },
  recommendation: {
    label: "Recommendations",
    icon: Sparkles,
    className: "bg-warning-soft text-warning",
  },
  task: { label: "Tasks", icon: CheckSquare2, className: "bg-secondary text-secondary-foreground" },
  deadline: {
    label: "Deadlines",
    icon: CalendarClock,
    className: "bg-destructive-soft text-destructive",
  },
  message: { label: "Messages", icon: MessageSquare, className: "bg-info-soft text-info" },
  return: { label: "Returns", icon: Inbox, className: "bg-success-soft text-success" },
};

const notificationTypes = [
  "all",
  "document",
  "ai-review",
  "recommendation",
  "task",
  "deadline",
  "message",
  "return",
] as const;

export function NotificationExperience({
  compact = false,
  onNavigate,
}: {
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const notifications = useNotificationStore((state) => state.notifications);
  const markRead = useNotificationStore((state) => state.markRead);
  const markAllRead = useNotificationStore((state) => state.markAllRead);
  const remove = useNotificationStore((state) => state.remove);
  const [tab, setTab] = useState<"all" | "unread">("all");
  const [typeFilter, setTypeFilter] = useState<(typeof notificationTypes)[number]>("all");

  const visible = useMemo(
    () =>
      notifications.filter(
        (notification) =>
          (tab === "all" || !notification.read) &&
          (typeFilter === "all" || notification.type === typeFilter),
      ),
    [notifications, tab, typeFilter],
  );
  const groups = useMemo(() => Object.groupBy(visible, getDateGroup), [visible]);
  const unread = notifications.filter((notification) => !notification.read).length;

  return (
    <div className={cn("flex min-h-0 flex-col", compact && "h-full")}>
      <div className="flex flex-wrap items-center gap-3 border-b px-5 py-4">
        <div>
          <h2 className="font-semibold">Notifications</h2>
          <p className="text-muted-foreground text-xs">
            {unread ? `${unread} unread update${unread === 1 ? "" : "s"}` : "You’re all caught up"}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          disabled={!unread}
          onClick={markAllRead}
        >
          <Check className="size-3.5" />
          Mark all read
        </Button>
      </div>

      <div className="space-y-3 border-b px-5 py-3">
        <div className="flex items-center gap-3">
          <Tabs value={tab} onValueChange={(value) => setTab(value as "all" | "unread")}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="unread">Unread {unread ? `(${unread})` : ""}</TabsTrigger>
            </TabsList>
          </Tabs>
          <Link
            href="/settings"
            onClick={onNavigate}
            className="text-muted-foreground hover:text-foreground ml-auto flex items-center gap-1.5 text-xs font-semibold"
          >
            <Settings className="size-3.5" />
            Preferences
          </Link>
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-0.5" aria-label="Notification type">
          {notificationTypes.map((type) => (
            <button
              key={type}
              onClick={() => setTypeFilter(type)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold",
                typeFilter === type ? "bg-secondary border-primary/20" : "bg-card hover:bg-muted",
              )}
            >
              {type === "all" ? "All types" : typeMetadata[type].label}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {visible.length ? (
          Object.entries(groups).map(([group, items]) =>
            items ? (
              <section key={group} className="mb-3">
                <h3 className="text-muted-foreground px-3 py-2 text-[10px] font-semibold tracking-[0.14em] uppercase">
                  {group}
                </h3>
                <div className="space-y-1">
                  {items.map((notification) => (
                    <NotificationRow
                      key={notification.id}
                      notification={notification}
                      compact={compact}
                      onRead={() => markRead(notification.id)}
                      onDelete={() => remove(notification.id)}
                      onNavigate={onNavigate}
                    />
                  ))}
                </div>
              </section>
            ) : null,
          )
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <span className="bg-muted mb-4 flex size-12 items-center justify-center rounded-full">
              <Bell className="text-muted-foreground size-5" />
            </span>
            <h3 className="font-semibold">
              {tab === "unread" ? "No unread notifications" : "No notifications"}
            </h3>
            <p className="text-muted-foreground mt-1 text-sm">
              {typeFilter === "all"
                ? "You’re up to date."
                : "No updates match the selected notification type."}
            </p>
          </div>
        )}
      </div>

      {compact && (
        <div className="border-t p-3">
          <Link
            href="/notifications"
            onClick={onNavigate}
            className="text-primary block text-center text-xs font-semibold"
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}

function NotificationRow({
  notification,
  compact,
  onRead,
  onDelete,
  onNavigate,
}: {
  notification: AppNotification;
  compact: boolean;
  onRead: () => void;
  onDelete: () => void;
  onNavigate?: () => void;
}) {
  const metadata = typeMetadata[notification.type ?? "document"];
  const Icon = metadata.icon;
  return (
    <div
      className={cn(
        "group relative flex gap-3 rounded-xl border border-transparent p-3",
        !notification.read && "bg-accent/35 border-primary/10",
      )}
    >
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg",
          metadata.className,
        )}
      >
        <Icon className="size-4" />
      </span>
      <Link
        href={notification.href ?? "/notifications"}
        onClick={() => {
          onRead();
          onNavigate?.();
        }}
        className="min-w-0 flex-1 pr-8 outline-none"
      >
        <span className="flex items-center gap-2">
          <span className="text-sm font-semibold">{notification.title}</span>
          {!notification.read && (
            <span className="bg-primary size-1.5 shrink-0 rounded-full" aria-label="Unread" />
          )}
        </span>
        <span className="text-muted-foreground mt-0.5 block text-xs leading-5">
          {notification.description}
        </span>
        <span className="text-muted-foreground mt-1.5 flex flex-wrap items-center gap-2 text-[10px]">
          {notification.relatedClient && <span>{notification.relatedClient}</span>}
          {notification.relatedClient && <span aria-hidden="true">·</span>}
          <span>{formatNotificationTime(notification.createdAt)}</span>
          {!compact && (
            <>
              <span aria-hidden="true">·</span>
              <Badge variant="outline" className="px-1.5 py-0 text-[9px]">
                {metadata.label}
              </Badge>
            </>
          )}
        </span>
      </Link>
      <button
        onClick={onDelete}
        className="text-muted-foreground hover:bg-destructive-soft hover:text-destructive absolute top-2.5 right-2 rounded-md p-1.5 opacity-60 group-hover:opacity-100 focus:opacity-100"
        aria-label={`Delete notification: ${notification.title}`}
      >
        <Trash2 className="size-3.5" />
      </button>
    </div>
  );
}

function getDateGroup(notification: AppNotification) {
  const date = notification.createdAt.slice(0, 10);
  if (date === "2026-07-24") return "Today";
  if (date === "2026-07-23") return "Yesterday";
  return "Earlier";
}

function formatNotificationTime(value: string) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Denver",
  }).format(date);
}
