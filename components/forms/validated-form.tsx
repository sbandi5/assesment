"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  type DefaultValues,
  type FieldValues,
  type SubmitHandler,
  type UseFormReturn,
  useForm,
} from "react-hook-form";
import type { z } from "zod";

export function ValidatedForm<TValues extends FieldValues>({
  schema,
  defaultValues,
  onSubmit,
  children,
  className,
}: {
  schema: z.ZodType<TValues, TValues>;
  defaultValues?: DefaultValues<TValues>;
  onSubmit: SubmitHandler<TValues>;
  children: (form: UseFormReturn<TValues, unknown, TValues>) => React.ReactNode;
  className?: string;
}) {
  const form = useForm<TValues, unknown, TValues>({
    resolver: zodResolver(schema),
    defaultValues,
  });
  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)} noValidate>
      {children(form)}
    </form>
  );
}
