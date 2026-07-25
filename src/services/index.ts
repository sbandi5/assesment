import type {
  AIRecommendation,
  APIResponse,
  Client,
  Conversation,
  Dashboard,
  DocumentRecord,
  Message,
  PaginatedRequest,
  Pagination,
  Task,
  TaxReturn,
} from "@/src/types";

export interface CrudService<TRecord, TCreate = Partial<TRecord>, TUpdate = Partial<TRecord>> {
  list(params?: PaginatedRequest, signal?: AbortSignal): Promise<APIResponse<TRecord[]>>;
  get(id: string, signal?: AbortSignal): Promise<APIResponse<TRecord>>;
  create(input: TCreate, signal?: AbortSignal): Promise<APIResponse<TRecord>>;
  update(id: string, input: TUpdate, signal?: AbortSignal): Promise<APIResponse<TRecord>>;
  remove(id: string, signal?: AbortSignal): Promise<void>;
}

export type ClientService = CrudService<Client>;
export type ReturnService = CrudService<TaxReturn>;
export type DocumentService = CrudService<DocumentRecord>;
export type TaskService = CrudService<Task>;

export interface AIService {
  recommendations(
    resourceId: string,
    signal?: AbortSignal,
  ): Promise<APIResponse<AIRecommendation[]>>;
}

export interface SearchService {
  search<T = unknown>(
    query: string,
    params?: PaginatedRequest,
    signal?: AbortSignal,
  ): Promise<APIResponse<T[]> & { meta?: { pagination?: Pagination } }>;
}

export interface DashboardService {
  get(signal?: AbortSignal): Promise<APIResponse<Dashboard>>;
}

export interface MessageService {
  conversations(signal?: AbortSignal): Promise<APIResponse<Conversation[]>>;
  messages(conversationId: string, signal?: AbortSignal): Promise<APIResponse<Message[]>>;
  send(conversationId: string, body: string, signal?: AbortSignal): Promise<APIResponse<Message>>;
}

export * from "./document-review";
