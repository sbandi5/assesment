"use client";

import { ChevronRight, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const labels: Record<string, string> = {
  returns: "Returns",
  clients: "Clients",
  dashboard: "Dashboard",
  review: "AI Review",
  notifications: "Notifications",
  onboarding: "Onboarding",
  documents: "Documents",
  messages: "Messages",
  tasks: "Tasks",
  "ai-assistant": "AI Assistant",
  reports: "Reports",
  settings: "Settings",
};

export function Breadcrumbs({ items }: { items?: string[] }) {
  const pathname = usePathname();
  const routeItems =
    pathname === "/"
      ? ["Dashboard"]
      : [
          "Dashboard",
          ...pathname
            .split("/")
            .filter(Boolean)
            .map(
              (segment) =>
                labels[segment] ??
                segment
                  .split("-")
                  .map((word) => word[0]?.toUpperCase() + word.slice(1))
                  .join(" "),
            ),
        ];
  const resolved = items ?? routeItems;
  return (
    <nav
      aria-label="Breadcrumb"
      className="text-muted-foreground flex min-w-0 items-center gap-1.5 text-xs"
    >
      {resolved.map((item, index) => (
        <span key={`${item}-${index}`} className="flex min-w-0 items-center gap-1.5">
          {index > 0 && <ChevronRight className="size-3 shrink-0" />}
          {index === 0 && resolved.length > 1 ? (
            <Link href="/dashboard" className="hover:text-foreground flex items-center gap-1">
              <Home className="size-3" />
              <span className="hidden sm:inline">{item}</span>
            </Link>
          ) : (
            <span
              className={
                index === resolved.length - 1 ? "text-foreground truncate font-medium" : "truncate"
              }
            >
              {item}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
