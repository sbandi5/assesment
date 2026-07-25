import { z } from "zod";

const publicEnvironmentSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("Ledgerly"),
  NEXT_PUBLIC_APP_ENV: z
    .enum(["development", "test", "staging", "production"])
    .default("development"),
  NEXT_PUBLIC_API_URL: z.string().url().default("http://localhost:8000/api/v1"),
  NEXT_PUBLIC_REVIEWER_ID: z.string().uuid().default("00000000-0000-4000-8000-000000000001"),
  NEXT_PUBLIC_MOCK_API_DELAY_MS: z.coerce.number().int().nonnegative().default(180),
  NEXT_PUBLIC_USE_MOCK_DOCUMENT_API: z
    .enum(["true", "false"])
    .default("true")
    .transform((value) => value === "true"),
});

const result = publicEnvironmentSchema.safeParse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_REVIEWER_ID: process.env.NEXT_PUBLIC_REVIEWER_ID,
  NEXT_PUBLIC_MOCK_API_DELAY_MS: process.env.NEXT_PUBLIC_MOCK_API_DELAY_MS,
  NEXT_PUBLIC_USE_MOCK_DOCUMENT_API: process.env.NEXT_PUBLIC_USE_MOCK_DOCUMENT_API,
});

if (!result.success) {
  throw new Error(`Invalid public environment configuration: ${result.error.message}`);
}

export const environment = {
  appName: result.data.NEXT_PUBLIC_APP_NAME,
  appEnvironment: result.data.NEXT_PUBLIC_APP_ENV,
  apiUrl: result.data.NEXT_PUBLIC_API_URL,
  reviewerId: result.data.NEXT_PUBLIC_REVIEWER_ID,
  mockApiDelayMs: result.data.NEXT_PUBLIC_MOCK_API_DELAY_MS,
  useMockDocumentApi: result.data.NEXT_PUBLIC_USE_MOCK_DOCUMENT_API,
  isProduction: result.data.NEXT_PUBLIC_APP_ENV === "production",
} as const;
