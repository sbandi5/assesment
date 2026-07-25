export const queryKeys = {
  all: ["ledgerly"] as const,
  dashboard: () => [...queryKeys.all, "dashboard"] as const,
  clients: {
    all: () => [...queryKeys.all, "clients"] as const,
    list: (filters?: unknown) => [...queryKeys.clients.all(), "list", filters] as const,
    detail: (id: string) => [...queryKeys.clients.all(), "detail", id] as const,
  },
  returns: (filters?: unknown) => [...queryKeys.all, "returns", filters] as const,
  documents: {
    all: () => [...queryKeys.all, "documents"] as const,
    list: (filters?: unknown) => [...queryKeys.documents.all(), "list", filters] as const,
    detail: (id: string) => [...queryKeys.documents.all(), "detail", id] as const,
    pages: (id: string) => [...queryKeys.documents.detail(id), "pages"] as const,
    recommendations: (id: string) =>
      [...queryKeys.documents.detail(id), "recommendations"] as const,
  },
  tasks: (filters?: unknown) => [...queryKeys.all, "tasks", filters] as const,
  messages: (conversationId?: string) => [...queryKeys.all, "messages", conversationId] as const,
  notifications: () => [...queryKeys.all, "notifications"] as const,
  search: (query: unknown) => [...queryKeys.all, "search", query] as const,
} as const;
