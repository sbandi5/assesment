"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  Bell,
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
import { useEffect, useState } from "react";
import { Breadcrumbs } from "./breadcrumbs";
import { Button } from "@/components/ui/button";

export function TopNav({ onMenu }: { onMenu: () => void }) {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === "undefined") return false;
    const stored = window.localStorage.getItem("ledgerly-theme");
    return stored
      ? stored === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);
  const toggleTheme = () => {
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("ledgerly-theme", next ? "dark" : "light");
    setIsDark(next);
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
      <Breadcrumbs items={["Workspace", "Overview"]} />
      <div className="ml-auto flex items-center gap-1.5">
        <button
          className="bg-card text-muted-foreground hidden h-9 w-64 items-center gap-2 rounded-lg border px-3 text-sm shadow-sm md:flex"
          aria-label="Global search"
        >
          <Search className="size-4" />
          <span>Search clients, returns...</span>
          <span className="bg-muted ml-auto flex items-center gap-0.5 rounded border px-1.5 py-0.5 text-[10px]">
            <Command className="size-2.5" />K
          </span>
        </button>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="size-[18px]" />
          <span className="border-background absolute top-2 right-2 size-2 rounded-full border-2 bg-red-500" />
        </Button>
        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
          {isDark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
        </Button>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button className="hover:bg-muted ml-1 flex items-center gap-2 rounded-lg p-1.5">
              <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-full text-[11px] font-bold">
                MC
              </span>
              <span className="hidden text-left xl:block">
                <span className="block text-xs font-semibold">Maya Chen</span>
                <span className="text-muted-foreground block text-[10px]">Preparer</span>
              </span>
              <ChevronDown className="text-muted-foreground hidden size-3.5 xl:block" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={8}
              className="bg-popover z-50 w-52 rounded-xl border p-1.5 text-sm shadow-xl"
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
