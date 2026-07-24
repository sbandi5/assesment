const publicEnv = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "Ledgerly",
  appEnv: process.env.NEXT_PUBLIC_APP_ENV ?? "development",
  mockApiDelayMs: Number(process.env.NEXT_PUBLIC_MOCK_API_DELAY_MS ?? 180),
} as const;

export const env = publicEnv;
