import {
  Bot,
  Bell,
  ChartNoAxesCombined,
  CheckSquare2,
  FileStack,
  FolderOpen,
  Gauge,
  Inbox,
  ScanSearch,
  Settings,
  Users,
} from "lucide-react";
import type { AppNotification, AppRole, NavigationItem, SearchResult } from "@/types/navigation";

const allRoles: AppRole[] = ["client", "preparer", "reviewer", "administrator"];
const staffRoles: AppRole[] = ["preparer", "reviewer", "administrator"];

export const navigationItems: NavigationItem[] = [
  { key: "dashboard", label: "Dashboard", href: "/dashboard", icon: Gauge, roles: allRoles },
  { key: "clients", label: "Clients", href: "/clients", icon: Users, roles: staffRoles },
  {
    key: "returns",
    label: "Returns",
    href: "/returns",
    icon: FileStack,
    roles: allRoles,
    badge: 12,
  },
  {
    key: "documents",
    label: "Documents",
    href: "/documents",
    icon: FolderOpen,
    roles: allRoles,
    badge: 4,
  },
  { key: "messages", label: "Messages", href: "/messages", icon: Inbox, roles: allRoles, badge: 4 },
  { key: "tasks", label: "Tasks", href: "/tasks", icon: CheckSquare2, roles: allRoles, badge: 6 },
  {
    key: "review",
    label: "AI Review",
    href: "/review",
    icon: ScanSearch,
    roles: staffRoles,
    badge: 3,
  },
  {
    key: "notifications",
    label: "Notifications",
    href: "/notifications",
    icon: Bell,
    roles: allRoles,
    badge: 3,
  },
  { key: "ai", label: "AI Assistant", href: "/ai-assistant", icon: Bot, roles: staffRoles },
  {
    key: "reports",
    label: "Reports",
    href: "/reports",
    icon: ChartNoAxesCombined,
    roles: ["reviewer", "administrator"],
  },
  { key: "settings", label: "Settings", href: "/settings", icon: Settings, roles: allRoles },
];

export const roleLabels: Record<AppRole, string> = {
  client: "Client",
  preparer: "Tax Preparer",
  reviewer: "Reviewer",
  administrator: "Administrator",
};

export const quickActionsByRole: Record<AppRole, string[]> = {
  client: ["Upload Document", "Create Task", "Message Tax Team"],
  preparer: ["Upload Document", "Create Task", "Message Client", "Review Return", "AI Analysis"],
  reviewer: ["Create Task", "Message Preparer", "Review Return", "AI Analysis"],
  administrator: [
    "Upload Document",
    "Create Task",
    "Message Client",
    "Review Return",
    "AI Analysis",
  ],
};

export const searchResults: SearchResult[] = [
  {
    id: "s1",
    category: "Returns",
    title: "Arbor & Finch LLC",
    description: "2025 1120-S · Client action needed",
    href: "/clients",
  },
  {
    id: "s2",
    category: "Returns",
    title: "Jordan Lee",
    description: "2025 1040 · Ready for review",
    href: "/returns",
  },
  {
    id: "s3",
    category: "Clients",
    title: "Elena Rodriguez",
    description: "Individual client · 3 active items",
    href: "/returns",
  },
  {
    id: "s4",
    category: "Documents",
    title: "2025 Payroll Summary.pdf",
    description: "Arbor & Finch LLC · 12 pages",
    href: "/documents",
  },
  {
    id: "s5",
    category: "Tasks",
    title: "Resolve payroll variance",
    description: "Critical · Due today",
    href: "/tasks",
  },
  {
    id: "s6",
    category: "Messages",
    title: "Corrected payroll report",
    description: "Client response · 2 hours ago",
    href: "/messages",
  },
  {
    id: "s7",
    category: "AI Suggestions",
    title: "Payroll expense may be understated",
    description: "94% confidence · $8,240 impact",
    href: "/review",
  },
];

export const initialNotifications: AppNotification[] = [
  {
    id: "n1",
    type: "document",
    title: "Client uploaded W-2",
    description: "Jordan Lee added W-2 Acme Corp.pdf.",
    timestamp: "8m",
    unread: true,
    href: "/documents",
  },
  {
    id: "n2",
    type: "ai",
    title: "AI flagged a discrepancy",
    description: "Payroll wages differ from the general ledger.",
    timestamp: "32m",
    unread: true,
    href: "/review",
  },
  {
    id: "n3",
    type: "return",
    title: "Return awaiting review",
    description: "Brightway Health is ready for sign-off.",
    timestamp: "1h",
    unread: true,
    href: "/returns",
  },
  {
    id: "n4",
    type: "message",
    title: "Message received",
    description: "Elena replied to your document request.",
    timestamp: "3h",
    unread: false,
    href: "/messages",
  },
];
