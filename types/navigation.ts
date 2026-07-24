import type { LucideIcon } from "lucide-react";
import type { UserRole } from "@/types/domain";

export type AppRole = Extract<UserRole, "client" | "preparer" | "reviewer"> | "administrator";
export type NavKey =
  "dashboard" | "returns" | "documents" | "messages" | "tasks" | "ai" | "reports" | "settings";

export interface NavigationItem {
  key: NavKey;
  label: string;
  href: string;
  icon: LucideIcon;
  roles: AppRole[];
  badge?: number;
}

export interface SearchResult {
  id: string;
  category: "Returns" | "Clients" | "Documents" | "Tasks" | "Messages" | "AI Suggestions";
  title: string;
  description: string;
  href: string;
}

export interface AppNotification {
  id: string;
  type: "document" | "ai" | "return" | "message";
  title: string;
  description: string;
  timestamp: string;
  unread: boolean;
  href: string;
}
