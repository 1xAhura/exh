/**
 * Error logging system.
 *
 * Every failure in the frontend↔backend conversation is logged with enough
 * detail to identify its source later:
 *
 * - Backend `Err(String)` rejections from a command → the command name, the
 *   exact arguments, the raw error text and the call time.
 * - Bridge/compatibility failures (missing command, argument or response
 *   shape drift after lib.rs changes, invoke outside the Tauri shell) → the
 *   same details plus the error's stack when one exists.
 * - Uncaught errors and unhandled promise rejections anywhere in the app →
 *   message, stack and source location via the global handlers installed in
 *   main.tsx.
 *
 * Entries are printed with console.error (visible in the webview devtools)
 * AND kept in a ring buffer exposed as `window.__exhLogs()` so past errors
 * can be dumped and inspected even after they scrolled away.
 */

/** One recorded failure. */
export interface ExhLogEntry {
  /** ISO timestamp of the moment the error was recorded. */
  time: string;
  /** Where the error came from: a command failure or an uncaught error. */
  kind: "command-error" | "uncaught-error" | "unhandled-rejection";
  /** Tauri command name, when the error happened around an invoke call. */
  command?: string;
  /** Command arguments (JSON, truncated) — the exact payload that failed. */
  args?: string;
  /** Human-readable error message. */
  message: string;
  /** Raw error text as received (backend Err string, TypeError text, ...). */
  raw?: string;
  /** Error stack, when the browser produced one. */
  stack?: string;
}

const MAX_ENTRIES = 200;
const MAX_TEXT = 1600;

const buffer: ExhLogEntry[] = [];

function truncate(text: string): string {
  return text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT)}… (truncated)` : text;
}

function record(entry: ExhLogEntry): void {
  buffer.push(entry);
  if (buffer.length > MAX_ENTRIES) buffer.shift();

  const head = `%c[EXH] ${entry.kind}${entry.command ? ` → ${entry.command}` : ""}`;
  const badge = "background:#7f1d1d;color:#fff;padding:1px 6px;border-radius:4px;font-weight:600";
  console.error(head, badge, `\nزمان: ${entry.time}`, entry.args ? `\nآرگومان‌ها: ${entry.args}` : "", `\nپیام: ${entry.message}`, entry.raw ? `\nخطای خام: ${truncate(entry.raw)}` : "", entry.stack ? `\n${entry.stack}` : "");
}

/** Logs a failed backend command (Err return, bridge or shape failure). */
export function logCommandError(command: string, args: Record<string, unknown> | undefined, raw: unknown, stack?: string): void {
  record({
    time: new Date().toISOString(),
    kind: "command-error",
    command,
    args: args ? truncate(safeJson(args)) : undefined,
    message: messageOf(raw),
    raw: textOf(raw),
    stack,
  });
}

/** Logs an uncaught error or unhandled rejection caught by a global handler. */
export function logGlobalError(kind: ExhLogEntry["kind"], message: string, stack?: string): void {
  record({
    time: new Date().toISOString(),
    kind,
    message,
    stack,
  });
}

/** All recorded entries, newest last. Also exposed as window.__exhLogs(). */
export function getExhLogs(): ExhLogEntry[] {
  return [...buffer];
}

function safeJson(value: unknown): string {
  try {
    return JSON.stringify(value, (_key, v) => (typeof v === "bigint" ? String(v) : v), 0) ?? "undefined";
  } catch {
    return String(value);
  }
}

function textOf(raw: unknown): string {
  if (typeof raw === "string") return raw;
  if (raw instanceof Error) return `${raw.name}: ${raw.message}`;
  try {
    return safeJson(raw);
  } catch {
    return String(raw);
  }
}

function messageOf(raw: unknown): string {
  if (typeof raw === "string") return raw;
  if (raw instanceof Error) return raw.message;
  return textOf(raw);
}

/**
 * Installs window-level handlers for anything that escapes the invoke
 * layer — the safety net for compatibility failures that do not pass
 * through a command call. Returns a cleanup function (used by tests).
 */
export function installGlobalErrorLogging(): void {
  if (typeof window === "undefined") return;

  window.addEventListener("error", (event) => {
    logGlobalError(
      "uncaught-error",
      event.message || "unknown error",
      event.error?.stack,
    );
  });

  window.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason;
    logGlobalError(
      "unhandled-rejection",
      messageOf(reason),
      reason instanceof Error ? reason.stack : undefined,
    );
  });

  (window as unknown as { __exhLogs: () => ExhLogEntry[] }).__exhLogs = getExhLogs;
}
