export type SearchResultType =
  "Clients" | "Tax returns" | "Documents" | "Tasks" | "Messages" | "AI recommendations";

export interface SearchResultRecord {
  id: string;
  type: SearchResultType;
  title: string;
  description: string;
  client?: string;
  taxReturn?: string;
  status: string;
  updated: string;
  href: string;
  keywords: string[];
}

export const searchResultTypes: Array<"All" | SearchResultType> = [
  "All",
  "Clients",
  "Tax returns",
  "Documents",
  "Tasks",
  "Messages",
  "AI recommendations",
];

export const suggestedSearches = [
  "returns ready for review",
  "documents awaiting review",
  "high confidence recommendations",
  "tasks due this week",
];

export const searchRecords: SearchResultRecord[] = [
  {
    id: "search-client-1",
    type: "Clients",
    title: "Summit Ridge Partners",
    description: "Partnership client with two active engagements.",
    client: "Summit Ridge Partners",
    taxReturn: "2025 Form 1065",
    status: "Active",
    updated: "12 minutes ago",
    href: "/clients",
    keywords: ["summit", "ridge", "partnership", "maya chen"],
  },
  {
    id: "search-client-2",
    type: "Clients",
    title: "Harbor & Pine Studio",
    description: "S Corporation awaiting two requested documents.",
    client: "Harbor & Pine Studio",
    taxReturn: "2025 Form 1120-S",
    status: "Awaiting documents",
    updated: "48 minutes ago",
    href: "/clients",
    keywords: ["harbor", "pine", "studio", "documents"],
  },
  {
    id: "search-return-1",
    type: "Tax returns",
    title: "2025 Federal Partnership Return",
    description: "Three workpapers require final reviewer sign-off.",
    client: "Summit Ridge Partners",
    taxReturn: "2025 Form 1065",
    status: "Ready for review",
    updated: "22 minutes ago",
    href: "/returns",
    keywords: ["1065", "federal", "partnership", "ready", "review"],
  },
  {
    id: "search-return-2",
    type: "Tax returns",
    title: "2025 Individual Income Tax Return",
    description: "Preparation is 74% complete with one open task.",
    client: "Avery Thompson",
    taxReturn: "2025 Form 1040",
    status: "In progress",
    updated: "Yesterday",
    href: "/returns",
    keywords: ["1040", "individual", "active", "avery"],
  },
  {
    id: "search-document-1",
    type: "Documents",
    title: "2025 Payroll Summary.pdf",
    description: "12-page payroll report processed by document intelligence.",
    client: "Harbor & Pine Studio",
    taxReturn: "2025 Form 1120-S",
    status: "Awaiting review",
    updated: "8 minutes ago",
    href: "/documents",
    keywords: ["payroll", "summary", "pdf", "document", "review"],
  },
  {
    id: "search-document-2",
    type: "Documents",
    title: "Brokerage Consolidated 1099.pdf",
    description: "Extracted values verified against the source document.",
    client: "Priya & Arun Mehta",
    taxReturn: "2025 Form 1040",
    status: "Reviewed",
    updated: "2 hours ago",
    href: "/documents",
    keywords: ["1099", "brokerage", "consolidated", "verified"],
  },
  {
    id: "search-task-1",
    type: "Tasks",
    title: "Resolve payroll variance",
    description: "Compare payroll expense to the year-end general ledger.",
    client: "Bluebird Hospitality",
    taxReturn: "2025 Form 1065",
    status: "Due today",
    updated: "35 minutes ago",
    href: "/tasks",
    keywords: ["task", "payroll", "variance", "due", "today"],
  },
  {
    id: "search-task-2",
    type: "Tasks",
    title: "Confirm extension payment",
    description: "Verify payment authorization before the filing deadline.",
    client: "Cedarline Construction",
    taxReturn: "2025 Form 1120-S",
    status: "Open",
    updated: "Yesterday",
    href: "/tasks",
    keywords: ["extension", "payment", "deadline", "open"],
  },
  {
    id: "search-message-1",
    type: "Messages",
    title: "Corrected payroll report attached",
    description: "Client confirmed the revised report replaces the prior upload.",
    client: "Harbor & Pine Studio",
    taxReturn: "2025 Form 1120-S",
    status: "Unread",
    updated: "1 hour ago",
    href: "/messages",
    keywords: ["message", "corrected", "payroll", "report", "unread"],
  },
  {
    id: "search-ai-1",
    type: "AI recommendations",
    title: "Payroll expense may be understated",
    description: "Suggested adjustment based on source-to-ledger variance.",
    client: "Bluebird Hospitality",
    taxReturn: "2025 Form 1065",
    status: "94% confidence",
    updated: "18 minutes ago",
    href: "/review",
    keywords: ["ai", "recommendation", "payroll", "confidence", "variance"],
  },
  {
    id: "search-ai-2",
    type: "AI recommendations",
    title: "Review state withholding amount",
    description: "Extracted withholding differs from the return workpaper.",
    client: "Avery Thompson",
    taxReturn: "2025 Form 1040",
    status: "68% confidence",
    updated: "3 hours ago",
    href: "/review",
    keywords: ["ai", "withholding", "state", "recommendation", "review"],
  },
];
