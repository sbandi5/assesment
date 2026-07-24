let generatedId = 0;

export function createAriaId(prefix = "ledgerly") {
  generatedId += 1;
  return `${prefix}-${generatedId}`;
}

export function describedBy(...ids: Array<string | undefined | false>) {
  const value = ids.filter(Boolean).join(" ");
  return value || undefined;
}

export function announce(message: string, priority: "polite" | "assertive" = "polite") {
  if (typeof document === "undefined") return;
  const region = document.createElement("div");
  region.setAttribute("role", priority === "assertive" ? "alert" : "status");
  region.setAttribute("aria-live", priority);
  region.className = "sr-only";
  region.textContent = message;
  document.body.append(region);
  window.setTimeout(() => region.remove(), 1_000);
}
