import * as React from "react";
import { cn } from "@/lib/utils";

type TextProps<T extends React.ElementType> = {
  as?: T;
  className?: string;
  children: React.ReactNode;
} & Omit<React.ComponentPropsWithoutRef<T>, "as" | "className" | "children">;

function createText<T extends React.ElementType>(defaultTag: T, styles: string) {
  return function Text({ as, className, ...props }: TextProps<T>) {
    const Component = as ?? defaultTag;
    return <Component className={cn(styles, className)} {...props} />;
  };
}

export const Display = createText("h1", "text-4xl font-semibold tracking-[-0.045em] sm:text-5xl");
export const PageTitle = createText("h1", "text-3xl font-semibold tracking-[-0.035em]");
export const SectionTitle = createText("h2", "text-xl font-semibold tracking-[-0.025em]");
export const CardTitleText = createText("h3", "text-base font-semibold tracking-[-0.015em]");
export const BodyText = createText("p", "text-sm leading-6");
export const SmallText = createText("p", "text-xs leading-5");
export const Caption = createText("span", "text-[11px] font-medium uppercase tracking-[0.12em]");
