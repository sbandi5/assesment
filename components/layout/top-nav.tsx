"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  Bell,
  Building2,
  ChevronDown,
  Command,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  UserRound,
} from "lucide-react";
import { useEffect } from "react";
import { Breadcrumbs } from "./breadcrumbs";
import { RoleSwitcher } from "./role-switcher";
import { Button } from "@/components/ui/button";
import { useNotificationStore } from "@/src/stores";

export function TopNav({
  onMenu,
  onSearch,
  onNotifications,
}: {
  onMenu: () => void;
  onSearch: () => void;
  onNotifications: () => void;
}) {
  const unread = useNotificationStore(
    (state) => state.notifications.filter((item) => !item.read).length,
  );
  useEffect(() => {
    const stored = window.localStorage.getItem("ledgerly-theme");
    const dark = stored
      ? stored === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", dark);
  }, []);
  const toggleTheme = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("ledgerly-theme", next ? "dark" : "light");
  };
  return (
    <header className="bg-background/92 sticky top-0 z-30 flex h-16 items-center border-b px-4 backdrop-blur-lg sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="mr-2 lg:hidden"
        onClick={onMenu}
        aria-label="Open navigation"
      >
        <Menu className="size-5" />
      </Button>
      <Breadcrumbs />
      <div className="ml-auto flex items-center gap-1.5">
        <button
          onClick={onSearch}
          className="bg-card text-muted-foreground hidden h-9 w-60 items-center gap-2 rounded-lg border px-3 text-sm shadow-sm md:flex"
          aria-label="Open global search"
        >
          <Search className="size-4" />
          <span className="truncate">Search everything...</span>
          <span className="bg-muted ml-auto flex items-center gap-0.5 rounded border px-1.5 py-0.5 text-[10px]">
            <Command className="size-2.5" />K
          </span>
        </button>
        <div className="bg-border hidden h-5 w-px lg:block" />
        <button
          className="hover:bg-muted hidden h-9 items-center gap-2 rounded-lg px-2.5 text-xs font-semibold lg:flex"
          aria-label="Current workspace"
        >
          <Building2 className="text-muted-foreground size-3.5" />
          Northstar Tax
          <ChevronDown className="text-muted-foreground size-3" />
        </button>
        <RoleSwitcher />
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          onClick={onNotifications}
          aria-label={`${unread} unread notifications`}
        >
          <Bell className="size-[18px]" />
          {unread > 0 && (
            <span className="border-background absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full border-2 bg-red-500 px-0.5 text-[9px] leading-3 font-bold text-white">
              {unread}
            </span>
          )}
        </Button>
        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
          <Sun className="hidden size-[18px] dark:block" />
          <Moon className="size-[18px] dark:hidden" />
        </Button>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button className="hover:bg-muted ml-1 flex items-center gap-2 rounded-lg p-1.5">
              <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-full text-[11px] font-bold">
                MC
              </span>
              <span className="hidden text-left xl:block">
                <span className="block text-xs font-semibold">Maya Chen</span>
                <span className="text-muted-foreground block text-[10px]">Northstar Tax</span>
              </span>
              <ChevronDown className="text-muted-foreground hidden size-3.5 xl:block" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={8}
              className="bg-popover z-50 w-52 rounded-xl border p-1.5 text-sm shadow-[var(--shadow-md)]"
            >
              <DropdownMenu.Label className="text-muted-foreground px-2 py-1.5 text-xs">
                maya@northstar.cpa
              </DropdownMenu.Label>
              <DropdownMenu.Separator className="bg-border my-1 h-px" />
              {[
                { icon: UserRound, label: "Profile" },
                { icon: Settings, label: "Workspace settings" },
                { icon: LogOut, label: "Sign out" },
              ].map(({ icon: Icon, label }) => (
                <DropdownMenu.Item
                  key={label}
                  className="hover:bg-muted flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 outline-none"
                >
                  <Icon className="text-muted-foreground size-4" />
                  {label}
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}
