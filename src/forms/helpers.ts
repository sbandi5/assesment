import { zodResolver } from "@hookform/resolvers/zod";
import type { FieldErrors, FieldValues, Path } from "react-hook-form";
import type { z } from "zod";
import type { APIError } from "@/src/types";

export function createZodFormResolver<TValues extends FieldValues>(
  schema: z.ZodType<TValues, TValues>,
) {
  return zodResolver(schema);
}

export function flattenFieldErrors<TValues extends FieldValues>(
  errors: FieldErrors<TValues>,
): Array<{ field: string; message: string }> {
  const output: Array<{ field: string; message: string }> = [];
  const visit = (value: unknown, path: string[] = []) => {
    if (!value || typeof value !== "object") return;
    const record = value as Record<string, unknown>;
    if (typeof record.message === "string") {
      output.push({ field: path.join("."), message: record.message });
      return;
    }
    Object.entries(record).forEach(([key, child]) => visit(child, [...path, key]));
  };
  visit(errors);
  return output;
}

export function mapAPIErrorToForm<TValues extends FieldValues>(
  error: APIError,
  setError: (name: Path<TValues>, error: { type: string; message: string }) => void,
) {
  Object.entries(error.fieldErrors ?? {}).forEach(([field, messages]) => {
    setError(field as Path<TValues>, {
      type: "server",
      message: messages[0] ?? error.message,
    });
  });
}
