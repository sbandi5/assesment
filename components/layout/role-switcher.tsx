"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, ShieldCheck } from "lucide-react";
import { useAppContext } from "./app-context";
import { roleLabels } from "@/features/shared/api/navigation-data";
import type { AppRole } from "@/types/navigation";

export function RoleSwitcher() {
  const { role, setRole } = useAppContext();
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          className="bg-card hover:bg-muted flex h-9 items-center gap-2 rounded-lg border px-2.5 text-xs font-semibold shadow-sm"
          aria-label="Switch current role"
        >
          <ShieldCheck className="text-primary size-3.5" />
          <span className="hidden sm:inline">{roleLabels[role]}</span>
          <ChevronDown className="text-muted-foreground size-3" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="bg-popover z-50 w-52 rounded-xl border p-1.5 text-sm shadow-[var(--shadow-md)]"
        >
          {(Object.keys(roleLabels) as AppRole[]).map((item) => (
            <DropdownMenu.Item
              key={item}
              onSelect={() => setRole(item)}
              className="hover:bg-muted flex cursor-pointer items-center rounded-lg px-2.5 py-2 outline-none"
            >
              {roleLabels[item]}
              {item === role && <Check className="text-primary ml-auto size-4" />}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
