export const routes = {
  dashboard: "/",
  clients: "/clients",
  returns: "/returns",
  documents: "/documents",
  tasks: "/tasks",
  messages: "/messages",
  notifications: "/notifications",
  search: "/search",
  settings: "/settings",
  onboarding: "/onboarding",
  review: "/review",
  unauthorized: "/unauthorized",
  forbidden: "/forbidden",
  offline: "/offline",
} as const;

export type AppRoute = (typeof routes)[keyof typeof routes];
