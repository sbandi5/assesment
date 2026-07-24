"use client";

import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cn } from "@/lib/utils";

export function Avatar({
  src,
  alt,
  fallback,
  className,
}: {
  src?: string;
  alt: string;
  fallback: string;
  className?: string;
}) {
  return (
    <AvatarPrimitive.Root
      className={cn(
        "bg-secondary text-secondary-foreground ring-background inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-semibold ring-2",
        className,
      )}
    >
      {src && <AvatarPrimitive.Image src={src} alt={alt} className="size-full object-cover" />}
      <AvatarPrimitive.Fallback delayMs={200}>{fallback}</AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
