export function normalizeSearchText(value: string) {
  return value
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .trim()
    .toLocaleLowerCase();
}

export function matchesSearch(value: string, query: string) {
  return normalizeSearchText(value).includes(normalizeSearchText(query));
}

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function clampConfidence(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function getConfidenceLevel(value: number) {
  const confidence = clampConfidence(value);
  if (confidence >= 0.85) return "high";
  if (confidence >= 0.6) return "medium";
  return "low";
}

export function getStatusTone(status: string) {
  const normalized = status.toLowerCase();
  if (["complete", "completed", "approved", "success"].includes(normalized)) return "success";
  if (["failed", "error", "rejected", "overdue"].includes(normalized)) return "error";
  if (["pending", "warning", "attention"].includes(normalized)) return "warning";
  if (["in-progress", "processing", "active"].includes(normalized)) return "info";
  return "neutral";
}

export function withAlpha(color: string, alpha: number) {
  const normalized = color.replace("#", "");
  if (!/^[\da-f]{6}$/i.test(normalized)) return color;
  const value = Number.parseInt(normalized, 16);
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
}
