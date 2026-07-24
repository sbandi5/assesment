export const applicationConstants = {
  appName: "Ledgerly",
  defaultPageSize: 20,
  pageSizeOptions: [10, 20, 50, 100],
  debounceMs: 300,
  notificationDurationMs: 5_000,
  maximumUploadBytes: 25 * 1024 * 1024,
} as const;

export const permissions = {
  clientRead: "client:read",
  clientWrite: "client:write",
  returnRead: "return:read",
  returnWrite: "return:write",
  documentRead: "document:read",
  documentWrite: "document:write",
  taskManage: "task:manage",
  settingsManage: "settings:manage",
} as const;

export type Permission = (typeof permissions)[keyof typeof permissions];

export const documentTypes = [
  "w2",
  "1099",
  "k1",
  "receipt",
  "identity",
  "tax-return",
  "other",
] as const;

export type DocumentType = (typeof documentTypes)[number];

export const statusValues = ["draft", "pending", "in-progress", "completed", "failed"] as const;
export const themeValues = ["light", "dark", "system"] as const;
