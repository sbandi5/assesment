export const defaultFeatureFlags = {
  aiFeatures: true,
  experimentalComponents: false,
  notifications: true,
  search: true,
  documentPreview: true,
  darkMode: true,
} as const;

export type FeatureFlag = keyof typeof defaultFeatureFlags;
export type FeatureFlags = Record<FeatureFlag, boolean>;
