import type { DocumentType, Permission } from "@/src/constants/application";

export type Identifier = string;
export type ISODateString = string;

export interface User {
  id: Identifier;
  name: string;
  email: string;
  avatarUrl?: string;
  permissions: Permission[];
}

export interface Client {
  id: Identifier;
  name: string;
  email?: string;
  status: string;
  createdAt: ISODateString;
}

export interface TaxReturn {
  id: Identifier;
  clientId: Identifier;
  taxYear: number;
  status: string;
  progress: number;
  dueAt?: ISODateString;
}

export interface DocumentRecord {
  id: Identifier;
  clientId?: Identifier;
  name: string;
  type: DocumentType;
  status: string;
  sizeBytes: number;
  uploadedAt: ISODateString;
}

export interface Task {
  id: Identifier;
  title: string;
  status: string;
  priority: "low" | "medium" | "high" | "urgent";
  assigneeId?: Identifier;
  dueAt?: ISODateString;
}

export interface AIRecommendation {
  id: Identifier;
  title: string;
  summary: string;
  confidence: number;
  status: "pending" | "accepted" | "rejected";
}

export interface ExtractedField {
  id: Identifier;
  key: string;
  label: string;
  value: unknown;
  confidence?: number;
  source?: string;
}

export interface Message {
  id: Identifier;
  conversationId: Identifier;
  authorId: Identifier;
  body: string;
  createdAt: ISODateString;
}

export interface Conversation {
  id: Identifier;
  participantIds: Identifier[];
  subject?: string;
  lastMessage?: Message;
}

export interface AppNotification {
  id: Identifier;
  title: string;
  description?: string;
  read: boolean;
  createdAt: ISODateString;
  type?: "document" | "ai-review" | "recommendation" | "task" | "deadline" | "message" | "return";
  href?: string;
  relatedClient?: string;
}

export interface Dashboard {
  metrics: Array<{ id: Identifier; label: string; value: number | string }>;
  updatedAt: ISODateString;
}
