"use client";

import {
  Bot,
  FileStack,
  FolderOpen,
  Gauge,
  HelpCircle,
  Inbox,
  Leaf,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const primaryItems = [
  { label: "Overview", icon: Gauge, active: true },
  { label: "Returns", icon: FileStack, count: 12 },
  { label: "Documents", icon: FolderOpen, count: 4 },
  { label: "Messages", icon: Inbox, count: 4 },
  { label: "Clients", icon: Users },
];

export function Sidebar({
  collapsed,
  mobileOpen,
  onCollapse,
  onMobileClose,
}: {
  collapsed: boolean;
  mobileOpen: boolean;
  onCollapse: () => void;
  onMobileClose: () => void;
}) {
  return (
    <>
      {mobileOpen && (
        <button
          className="fixed inset-0 z-40 bg-black/35 lg:hidden"
          onClick={onMobileClose}
          aria-label="Close navigation"
        />
      )}
      <aside
        className={cn(
          "bg-sidebar text-sidebar-foreground fixed inset-y-0 left-0 z-50 flex flex-col transition-all duration-200 lg:translate-x-0",
          collapsed ? "lg:w-[76px]" : "lg:w-64",
          mobileOpen ? "w-64 translate-x-0" : "w-64 -translate-x-full",
        )}
      >
        <div className="flex h-16 items-center border-b border-white/10 px-5">
          <div className="text-sidebar flex size-8 shrink-0 items-center justify-center rounded-lg bg-white">
            <Leaf className="size-4 fill-current" />
          </div>
          {!collapsed && (
            <span className="ml-3 text-lg font-semibold tracking-[-0.03em]">Ledgerly</span>
          )}
        </div>
        <nav className="flex-1 space-y-1 p-3" aria-label="Main navigation">
          {primaryItems.map(({ label, icon: Icon, active, count }) => (
            <a
              key={label}
              href="#"
              onClick={onMobileClose}
              className={cn(
                "group flex h-10 items-center rounded-lg px-3 text-sm font-medium text-white/70 transition-colors hover:bg-white/8 hover:text-white",
                active && "bg-white/12 text-white",
                collapsed && "lg:justify-center lg:px-0",
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="size-[18px] shrink-0" />
              {!collapsed && (
                <>
                  <span className="ml-3">{label}</span>
                  {count && (
                    <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[11px]">
                      {count}
                    </span>
                  )}
                </>
              )}
            </a>
          ))}
          <div className="pt-5 pb-1">
            {!collapsed && (
              <p className="px-3 text-[10px] font-semibold tracking-[0.18em] text-white/35 uppercase">
                Intelligence
              </p>
            )}
          </div>
          <a
            href="#"
            className={cn(
              "flex h-10 items-center rounded-lg px-3 text-sm font-medium text-white/70 hover:bg-white/8 hover:text-white",
              collapsed && "lg:justify-center lg:px-0",
            )}
          >
            <Bot className="size-[18px]" />
            {!collapsed && (
              <>
                <span className="ml-3">AI review</span>
                <Sparkles className="ml-auto size-3.5 text-emerald-300" />
              </>
            )}
          </a>
        </nav>
        <div className="space-y-1 border-t border-white/10 p-3">
          {[
            { label: "Settings", icon: Settings },
            { label: "Help center", icon: HelpCircle },
          ].map(({ label, icon: Icon }) => (
            <a
              key={label}
              href="#"
              className={cn(
                "flex h-9 items-center rounded-lg px-3 text-sm text-white/60 hover:bg-white/8 hover:text-white",
                collapsed && "lg:justify-center lg:px-0",
              )}
            >
              <Icon className="size-4" />
              {!collapsed && <span className="ml-3">{label}</span>}
            </a>
          ))}
          <button
            onClick={onCollapse}
            className="hidden h-9 w-full items-center rounded-lg px-3 text-sm text-white/60 hover:bg-white/8 hover:text-white lg:flex"
          >
            {collapsed ? (
              <PanelLeftOpen className="mx-auto size-4" />
            ) : (
              <>
                <PanelLeftClose className="size-4" />
                <span className="ml-3">Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
