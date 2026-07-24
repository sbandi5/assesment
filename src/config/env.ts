import { z } from "zod";

const publicEnvironmentSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("Ledgerly"),
  NEXT_PUBLIC_APP_ENV: z
    .enum(["development", "test", "staging", "production"])
    .default("development"),
  NEXT_PUBLIC_API_URL: z.string().url().default("http://localhost:3000/api"),
  NEXT_PUBLIC_MOCK_API_DELAY_MS: z.coerce.number().int().nonnegative().default(180),
});

const result = publicEnvironmentSchema.safeParse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_MOCK_API_DELAY_MS: process.env.NEXT_PUBLIC_MOCK_API_DELAY_MS,
});

if (!result.success) {
  throw new Error(`Invalid public environment configuration: ${result.error.message}`);
}

export const environment = {
  appName: result.data.NEXT_PUBLIC_APP_NAME,
  appEnvironment: result.data.NEXT_PUBLIC_APP_ENV,
  apiUrl: result.data.NEXT_PUBLIC_API_URL,
  mockApiDelayMs: result.data.NEXT_PUBLIC_MOCK_API_DELAY_MS,
  isProduction: result.data.NEXT_PUBLIC_APP_ENV === "production",
} as const;
