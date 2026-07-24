"use client";

import * as DropdownPrimitive from "@radix-ui/react-dropdown-menu";
import { Check, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export const Dropdown = DropdownPrimitive.Root;
export const DropdownTrigger = DropdownPrimitive.Trigger;
export function DropdownContent({
  className,
  ...props
}: React.ComponentProps<typeof DropdownPrimitive.Content>) {
  return (
    <DropdownPrimitive.Portal>
      <DropdownPrimitive.Content
        sideOffset={6}
        className={cn(
          "bg-popover z-50 min-w-44 rounded-lg border p-1.5 text-sm shadow-[var(--shadow-md)]",
          className,
        )}
        {...props}
      />
    </DropdownPrimitive.Portal>
  );
}
export function DropdownItem({
  className,
  ...props
}: React.ComponentProps<typeof DropdownPrimitive.Item>) {
  return (
    <DropdownPrimitive.Item
      className={cn(
        "data-[highlighted]:bg-muted flex cursor-default items-center gap-2 rounded-md px-2.5 py-2 outline-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
export function DropdownCheckboxItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DropdownPrimitive.CheckboxItem>) {
  return (
    <DropdownPrimitive.CheckboxItem
      className={cn(
        "data-[highlighted]:bg-muted relative flex cursor-default items-center rounded-md py-2 pr-2 pl-8 outline-none",
        className,
      )}
      {...props}
    >
      <span className="absolute left-2.5">
        <DropdownPrimitive.ItemIndicator>
          <Check className="size-3.5" />
        </DropdownPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownPrimitive.CheckboxItem>
  );
}
export const DropdownLabel = DropdownPrimitive.Label;
export const DropdownSeparator = DropdownPrimitive.Separator;
export const DropdownSub = DropdownPrimitive.Sub;
export const DropdownSubTrigger = ({
  children,
  ...props
}: React.ComponentProps<typeof DropdownPrimitive.SubTrigger>) => (
  <DropdownPrimitive.SubTrigger
    className="data-[state=open]:bg-muted flex items-center rounded-md px-2.5 py-2 outline-none"
    {...props}
  >
    {children}
    <ChevronRight className="ml-auto size-3.5" />
  </DropdownPrimitive.SubTrigger>
);
