"use client";

import { Bell, MessageCircle, Paperclip, Send, X } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface Conversation {
  id: string;
  title: string;
  preview: string;
  time: string;
  unread?: number;
  initials: string;
}
export function ConversationList({
  conversations,
  selectedId,
  onSelect,
}: {
  conversations: Conversation[];
  selectedId?: string;
  onSelect?: (conversation: Conversation) => void;
}) {
  return (
    <div className="divide-y">
      {conversations.map((conversation) => (
        <button
          key={conversation.id}
          onClick={() => onSelect?.(conversation)}
          className={cn(
            "hover:bg-muted/50 flex w-full gap-3 p-3 text-left",
            selectedId === conversation.id && "bg-accent",
          )}
        >
          <Avatar alt={conversation.title} fallback={conversation.initials} />
          <span className="min-w-0 flex-1">
            <span className="flex justify-between gap-2">
              <span className="truncate text-sm font-semibold">{conversation.title}</span>
              <span className="text-muted-foreground text-[10px]">{conversation.time}</span>
            </span>
            <span className="text-muted-foreground mt-1 block truncate text-xs">
              {conversation.preview}
            </span>
          </span>
          {conversation.unread ? <Badge>{conversation.unread}</Badge> : null}
        </button>
      ))}
    </div>
  );
}
export function MessageBubble({
  author,
  initials,
  message,
  time,
  own,
  internal,
}: {
  author: string;
  initials: string;
  message: string;
  time: string;
  own?: boolean;
  internal?: boolean;
}) {
  return (
    <div className={cn("flex max-w-[85%] gap-2", own && "ml-auto flex-row-reverse")}>
      <Avatar alt={author} fallback={initials} className="size-7" />
      <div>
        <div
          className={cn(
            "rounded-2xl px-4 py-2.5 text-sm leading-6",
            own ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-muted rounded-tl-sm",
            internal && "border-warning/30 bg-warning-soft text-foreground border",
          )}
        >
          <div className="mb-1 flex items-center gap-2 text-[10px] font-semibold opacity-75">
            {author}
            {internal && <Badge variant="warning">Internal</Badge>}
          </div>
          {message}
        </div>
        <p className={cn("text-muted-foreground mt-1 text-[10px]", own && "text-right")}>{time}</p>
      </div>
    </div>
  );
}
export function MessageComposer({ onSend }: { onSend?: (message: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <div className="bg-card rounded-xl border p-3">
      <Textarea
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Write a message..."
        className="min-h-20 resize-none border-0 p-0 shadow-none focus:ring-0"
        aria-label="Message"
      />
      <div className="mt-2 flex items-center">
        <Button variant="ghost" size="icon" aria-label="Attach file">
          <Paperclip className="size-4" />
        </Button>
        <Button
          className="ml-auto"
          size="sm"
          disabled={!value.trim()}
          onClick={() => {
            onSend?.(value);
            setValue("");
          }}
        >
          <Send className="size-4" />
          Send
        </Button>
      </div>
    </div>
  );
}
export function MentionChip({ name, onRemove }: { name: string; onRemove?: () => void }) {
  return (
    <span className="bg-info-soft text-info inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium">
      @{name}
      {onRemove && (
        <button onClick={onRemove} aria-label={`Remove ${name}`}>
          <X className="size-3" />
        </button>
      )}
    </span>
  );
}
export function NotificationBell({ count, onClick }: { count: number; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="hover:bg-muted relative rounded-lg p-2"
      aria-label={`${count} notifications`}
    >
      <Bell className="size-5" />
      {count > 0 && (
        <span className="bg-destructive absolute top-0 right-0 min-w-4 rounded-full px-1 text-[9px] font-bold text-white">
          {count}
        </span>
      )}
    </button>
  );
}
export function NotificationCard({
  title,
  description,
  time,
  unread,
}: {
  title: string;
  description: string;
  time: string;
  unread?: boolean;
}) {
  return (
    <Card className="relative flex gap-3 p-4">
      {unread && <span className="bg-primary absolute top-3 right-3 size-2 rounded-full" />}
      <Bell className="text-muted-foreground size-4" />
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-muted-foreground mt-1 text-xs">{description}</p>
        <p className="text-muted-foreground mt-2 text-[10px]">{time}</p>
      </div>
    </Card>
  );
}
export function ActivityFeed({
  items,
}: {
  items: { id: string; title: string; detail: string; time: string }[];
}) {
  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div key={item.id} className="flex gap-3">
          <span className="bg-secondary flex size-7 items-center justify-center rounded-full">
            <MessageCircle className="size-3.5" />
          </span>
          <div>
            <p className="text-sm font-medium">{item.title}</p>
            <p className="text-muted-foreground text-xs">{item.detail}</p>
            <p className="text-muted-foreground mt-1 text-[10px]">{item.time}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
export function CommentThread({
  comments,
}: {
  comments: { id: string; author: string; initials: string; message: string; time: string }[];
}) {
  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <div key={comment.id} className="flex gap-3">
          <Avatar alt={comment.author} fallback={comment.initials} className="size-8" />
          <div className="bg-muted/60 flex-1 rounded-lg p-3">
            <p className="text-xs font-semibold">
              {comment.author}
              <span className="text-muted-foreground ml-2 font-normal">{comment.time}</span>
            </p>
            <p className="mt-1 text-sm leading-5">{comment.message}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
