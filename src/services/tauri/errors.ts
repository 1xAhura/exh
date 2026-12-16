/**
 * Error taxonomy for backend communication.
 *
 * Every Tauri command in lib.rs returns `Result<T, String>`: failures arrive
 * as plain strings such as "person #3 not found". This module converts those
 * raw strings into typed errors and Persian user messages, while keeping the
 * technical detail available for debugging. Errors are never swallowed.
 */

/** Base class for application-level errors shown to the user. */
export class AppError extends Error {
  readonly technical?: string;

  constructor(message: string, options?: { technical?: string; cause?: unknown }) {
    super(message, options?.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = "AppError";
    this.technical = options?.technical;
  }
}

/** Thrown when the app runs outside the Tauri desktop webview. */
export class TauriUnavailableError extends AppError {
  constructor() {
    super(
      "این عملیات فقط درون برنامه دسکتاپ در دسترس است. برای کار با داده‌های واقعی، برنامه را از طریق Tauri اجرا کنید.",
      { technical: "Tauri IPC bridge is not available in this environment." },
    );
    this.name = "TauriUnavailableError";
  }
}

/** Thrown when a backend command returns an `Err(String)`. */
export class BackendCommandError extends AppError {
  readonly command: string;
  readonly raw: string;

  constructor(command: string, raw: string) {
    super(translateBackendMessage(raw, command), {
      technical: `command "${command}" failed: ${raw}`,
    });
    this.name = "BackendCommandError";
    this.command = command;
    this.raw = raw;
  }
}

const ENTITY_LABELS: Record<string, string> = {
  person: "شخص",
  car: "وسیله نقلیه",
  payment: "پرداخت",
  contract: "قرارداد",
};

function translateBackendMessage(raw: string, command: string): string {
  const notFound = /^(\w+) #(\d+) not found$/.exec(raw.trim());
  if (notFound) {
    const entity = ENTITY_LABELS[notFound[1]] ?? "رکورد";
    const id = notFound[2];
    return `${entity} با شناسه «${id}» در سامانه یافت نشد. (فرمان: ${command})`;
  }
  if (raw.includes("Mutex") || raw.includes("poisoned")) {
    return "خطای داخلی در دسترسی به داده‌های برنامه رخ داد. لطفاً دوباره تلاش کنید.";
  }
  // Deserialize failures and unknown errors get a generic actionable message.
  return `اجرای عملیات «${command}» در بک‌اند ناموفق بود.`;
}

/** Best-effort Persian message for any thrown value. */
export function toUserMessage(error: unknown): string {
  if (error instanceof AppError) return error.message;
  if (error instanceof Error) {
    return `خطای غیرمنتظره در رابط کاربری رخ داد: ${error.message}`;
  }
  return "خطای ناشناخته‌ای رخ داد.";
}

/** Technical detail (console/toast description) for any thrown value. */
export function technicalDetail(error: unknown): string | undefined {
  if (error instanceof BackendCommandError) return error.technical;
  if (error instanceof AppError) return error.technical;
  if (error instanceof Error) return error.stack ?? error.message;
  return String(error);
}
