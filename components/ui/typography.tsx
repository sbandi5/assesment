import * as React from "react";
import { cn } from "@/lib/utils";

export const Display = ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h1
    className={cn("text-4xl font-semibold tracking-[-0.045em] sm:text-5xl", className)}
    {...props}
  />
);
export const PageTitle = ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h1 className={cn("text-3xl font-semibold tracking-[-0.035em]", className)} {...props} />
);
export const SectionTitle = ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h2 className={cn("text-xl font-semibold tracking-[-0.025em]", className)} {...props} />
);
export const CardTitleText = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={cn("text-base font-semibold tracking-[-0.015em]", className)} {...props} />
);
export const BodyText = ({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn("text-sm leading-6", className)} {...props} />
);
export const SmallText = ({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn("text-xs leading-5", className)} {...props} />
);
export const Caption = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => (
  <span
    className={cn("text-[11px] font-medium tracking-[0.12em] uppercase", className)}
    {...props}
  />
);
