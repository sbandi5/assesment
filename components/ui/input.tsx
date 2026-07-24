import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "bg-card placeholder:text-muted-foreground/70 focus:border-ring focus:ring-ring/15 disabled:bg-muted h-10 w-full rounded-lg border px-3 text-sm shadow-[var(--shadow-sm)] transition-[border-color,box-shadow] outline-none focus:ring-3 disabled:cursor-not-allowed disabled:opacity-70",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "bg-card placeholder:text-muted-foreground/70 focus:border-ring focus:ring-ring/15 disabled:bg-muted min-h-24 w-full resize-y rounded-lg border px-3 py-2.5 text-sm shadow-[var(--shadow-sm)] transition-[border-color,box-shadow] outline-none focus:ring-3 disabled:cursor-not-allowed disabled:opacity-70",
        className,
      )}
      {...props}
    />
  );
}
