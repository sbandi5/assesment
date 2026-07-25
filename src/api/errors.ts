import axios from "axios";
import type { APIError } from "@/src/types";

export function parseAPIError(error: unknown): APIError {
  if (axios.isAxiosError(error)) {
    const payload = error.response?.data as
      | (Partial<APIError> & {
          errors?: Array<{ code?: string; message?: string; details?: unknown }>;
          metadata?: { request_id?: string };
        })
      | undefined;
    const backendError = payload?.errors?.[0];
    return {
      code: backendError?.code ?? payload?.code ?? error.code ?? "REQUEST_FAILED",
      message:
        backendError?.message ??
        payload?.message ??
        error.message ??
        "The request could not be completed.",
      status: error.response?.status,
      fieldErrors: payload?.fieldErrors,
      requestId:
        payload?.requestId ??
        payload?.metadata?.request_id ??
        error.response?.headers["x-request-id"],
      cause: error,
    };
  }

  if (error instanceof Error) {
    return { code: "UNEXPECTED_ERROR", message: error.message, cause: error };
  }

  return { code: "UNKNOWN_ERROR", message: "An unexpected error occurred.", cause: error };
}
