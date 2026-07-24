export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface APIResponse<T> {
  data: T;
  meta?: {
    pagination?: Pagination;
    requestId?: string;
  };
}

export interface APIError {
  code: string;
  message: string;
  status?: number;
  fieldErrors?: Record<string, string[]>;
  requestId?: string;
  cause?: unknown;
}

export interface PaginatedRequest {
  page?: number;
  pageSize?: number;
  search?: string;
  sort?: string;
}

export type AsyncStatus = "idle" | "loading" | "success" | "error";
