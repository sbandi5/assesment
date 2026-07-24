export type ID = string;
export type UserRole = "preparer" | "reviewer" | "firm_admin" | "client";
export type Priority = "critical" | "high" | "medium" | "low";
export type ReturnStatus =
  | "intake"
  | "documents_pending"
  | "in_preparation"
  | "client_action"
  | "ready_for_review"
  | "filed";
export type DocumentStatus = "needs_review" | "verified" | "processing" | "missing";
export type TaskStatus = "open" | "in_progress" | "blocked" | "complete";
export type MessageVisibility = "client" | "internal";
export type AISuggestionStatus = "new" | "accepted" | "dismissed" | "needs_review";

export interface User {
  id: ID;
  name: string;
  email: string;
  role: UserRole;
  initials: string;
  firmName?: string;
}

export interface Document {
  id: ID;
  clientId: ID;
  name: string;
  category: string;
  status: DocumentStatus;
  uploadedAt: string;
  pages: number;
  source?: string;
}

export interface TaxReturn {
  id: ID;
  clientId: ID;
  clientName: string;
  taxYear: number;
  type: "1040" | "1120-S" | "1065";
  status: ReturnStatus;
  progress: number;
  assigneeId: ID;
  dueDate: string;
  priority: Priority;
  openItems: number;
  potentialRefund?: number;
}

export interface Task {
  id: ID;
  returnId: ID;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  ownerId: ID;
  dueDate: string;
  category: "client_request" | "review" | "preparation" | "ai_review";
}

export interface Message {
  id: ID;
  threadId: ID;
  returnId: ID;
  documentId?: ID;
  authorId: ID;
  body: string;
  visibility: MessageVisibility;
  sentAt: string;
  requiresResponse: boolean;
}

export interface AISuggestion {
  id: ID;
  returnId: ID;
  title: string;
  summary: string;
  confidence: number;
  status: AISuggestionStatus;
  evidence: string[];
  impact: number;
  createdAt: string;
}

export interface StatusDefinition {
  id: ReturnStatus;
  label: string;
  description: string;
  audienceDescription: string;
  order: number;
}

export interface DashboardData {
  currentUser: User;
  returns: TaxReturn[];
  tasks: Task[];
  suggestions: AISuggestion[];
  unreadMessages: number;
}
