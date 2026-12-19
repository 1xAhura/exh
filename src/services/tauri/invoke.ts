/**
 * Thin wrapper around the Tauri `invoke` bridge.
 *
 * Rules:
 * - Command names are exactly the ones registered in `src-tauri/lib.rs`.
 * - Argument keys use camelCase, which is what Tauri maps to the Rust
 *   snake_case parameter names (e.g. `paymentId` -> `payment_id`).
 * - Backend `Err(String)` rejects arrive here as a string and are converted
 *   to a `BackendError` carrying a Persian message for the UI layer.
 */

import { invoke as tauriInvoke } from "@tauri-apps/api/core";
import { logCommandError } from "@/lib/logger";

export class BackendError extends Error {
  /** Raw backend message, kept for developer diagnostics only. */
  readonly raw: string;
  /** True when the app runs outside the Tauri shell (e.g. plain browser). */
  readonly notInTauri: boolean;

  constructor(message: string, raw: string, notInTauri = false) {
    super(message);
    this.name = "BackendError";
    this.raw = raw;
    this.notInTauri = notInTauri;
  }
}

type CommandArgs = Record<string, unknown>;

export async function invoke<T>(command: string, args?: CommandArgs): Promise<T> {
  try {
    return await tauriInvoke<T>(command, args ?? {});
  } catch (raw) {
    // Log every failure with full context: backend Err() strings, unknown
    // commands and response-shape drift after lib.rs changes all land here.
    logCommandError(command, args, raw, raw instanceof Error ? raw.stack : undefined);
    throw toBackendError(raw);
  }
}

/** Converts anything the bridge rejects with into a user-presentable error. */
export function toBackendError(raw: unknown): BackendError {
  // Outside Tauri, invoke throws because the bridge is unavailable.
  if (typeof raw === "string" && raw.includes("__TAURI_INTERNALS__")) {
    return new BackendError("این عملیات فقط درون برنامه دسکتاپ در دسترس است.", String(raw), true);
  }
  if (raw instanceof TypeError && String(raw.message).includes("__TAURI_INTERNALS__")) {
    return new BackendError("این عملیات فقط درون برنامه دسکتاپ در دسترس است.", String(raw.message), true);
  }
  if (typeof raw === "string") {
    return new BackendError(describeRawMessage(raw), raw);
  }
  if (raw instanceof Error) {
    return new BackendError(describeRawMessage(raw.message), raw.message);
  }
  return new BackendError("خطای ناشناخته در ارتباط با هسته برنامه", String(raw));
}

function describeRawMessage(raw: string): string {
  const patterns: Array<[RegExp, string]> = [
    [/person #(\d+) not found/, "شخصی با شناسه «$1» یافت نشد"],
    [/car #(\d+) not found/, "خودرویی با شناسه «$1» یافت نشد"],
    [/contract #(\d+) not found/, "قراردادی با شناسه «$1» یافت نشد"],
    [/payment #(\d+) not found/, "پرداختی با شناسه «$1» یافت نشد"],
    [/operating expense #(\d+) not found/, "هزینه‌ای با شناسه «$1» یافت نشد"],
    [/payment #(\d+) is not a check/, "پرداخت با شناسه «$1» یک چک نیست و وضعیت ندارد"],
    [/Failed to (fetch|serialize|deserialize)/, "خطا در تبادل داده با هسته برنامه"],
  ];
  for (const [re, message] of patterns) {
    if (re.test(raw)) return raw.replace(re, message);
  }
  // Fallback: short, non-technical wording. The raw text stays on the
  // BackendError for developer diagnostics (never shown in the UI).
  return "انجام عملیات با خطا مواجه شد. لطفاً دوباره تلاش کنید.";
}
