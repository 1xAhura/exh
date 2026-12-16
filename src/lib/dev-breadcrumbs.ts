/**
 * DEV-ONLY crash breadcrumbs.
 *
 * Writes the last reached execution stage into localStorage, which survives a
 * renderer-process death (the suspected failure mode: the WebView compositor
 * dies mid-paint, the console dies with it and shows nothing). After a white
 * screen, reload the page: main.tsx logs the persisted crumb to the console.
 *
 * No-ops in production builds.
 */

const KEY = "dev-crumb:last";

export function crumb(stage: string): void {
  if (!import.meta.env.DEV) return;
  try {
    localStorage.setItem(KEY, stage);
  } catch {
    /* storage unavailable — diagnostics only */
  }
}

export function lastCrumb(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function clearCrumb(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
