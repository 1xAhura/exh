/**
 * Iranian national ID (کد ملی) validation.
 *
 * The backend field is a plain `String` with no constraint, so validation is
 * intentionally *non-blocking*: a 10-digit value is checked against the
 * official checksum algorithm and a mismatch produces a warning (typo guard),
 * but values of other shapes (foreign IDs, passport numbers recorded as text)
 * are still accepted to avoid preventing legitimate transactions.
 */

import { isAsciiDigits, normalizeDigits } from "./digits";

export type NationalIdCheck =
  | "empty"
  | "non-numeric"
  | "invalid-length"
  | "invalid-checksum"
  | "valid";

export function checkNationalId(raw: string): NationalIdCheck {
  const normalized = normalizeDigits(raw).trim();
  if (normalized === "") return "empty";
  if (!isAsciiDigits(normalized)) return "non-numeric";
  if (normalized.length !== 10) return "invalid-length";

  // All-same-digit numbers pass the checksum math but are never real IDs.
  if (/^(\d)\1{9}$/.test(normalized)) return "invalid-checksum";

  const digits = normalized.split("").map((d) => Number(d));
  let sum = 0;
  for (let i = 0; i < 9; i += 1) {
    sum += digits[i] * (10 - i);
  }
  const remainder = sum % 11;
  const check = digits[9];
  const expected = remainder < 2 ? remainder : 11 - remainder;
  return check === expected ? "valid" : "invalid-checksum";
}

/** Warning message to display under the field, or null when acceptable. */
export function nationalIdWarning(raw: string): string | null {
  const result = checkNationalId(raw);
  switch (result) {
    case "invalid-checksum":
      return "کد ملی واردشده با الگوی رسمی مطابقت ندارد؛ لطفاً ارقام را بررسی کنید.";
    case "invalid-length":
      return "کد ملی معمولاً ۱۰ رقم است؛ در صورت نیاز مقدار را بررسی کنید.";
    default:
      return null;
  }
}
