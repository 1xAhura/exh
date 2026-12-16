/**
 * Monetary formatting for Iranian rial amounts.
 *
 * Rules:
 * - Internal representation and backend payloads are exact integers (never
 *   formatted strings).
 * - Display representation uses Persian digits with fa-IR group separators.
 * - Toman is only shown as an auxiliary hint; the contract currency is rial.
 */

import { groupInt, MAX_SAFE_AMOUNT } from "./number";
import { numberToPersianWords, PERSIAN_WORDS_MAX } from "./persian-words";
import { toPersianDigits } from "./digits";

/** "۴۵٬۰۰۰٬۰۰۰ ریال" */
export function formatRial(amount: number, options?: { withUnit?: boolean }): string {
  const withUnit = options?.withUnit ?? true;
  if (!Number.isSafeInteger(amount) || amount < 0) return "—";
  const digits = groupInt(amount);
  return withUnit ? `${digits} ریال` : digits;
}

/** Compact "approximation in toman" hint, e.g. "معادل ۴٬۵۰۰٬۰۰۰ تومان". */
export function formatTomanHint(amount: number): string | null {
  if (!Number.isSafeInteger(amount) || amount < 0) return null;
  if (amount % 10 !== 0) return null; // avoid fractional tomans
  return `معادل ${groupInt(amount / 10)} تومان`;
}

/**
 * "چهل‌وپنج میلیون ریال" — spelled-out form for data-entry verification.
 * Returns null when the value cannot be spelled out.
 */
export function rialWords(amount: number): string | null {
  if (!Number.isSafeInteger(amount) || amount < 0 || amount > PERSIAN_WORDS_MAX) {
    return null;
  }
  try {
    return `${numberToPersianWords(amount)} ریال`;
  } catch {
    return null;
  }
}

/** Persian-digit rendering of a raw count or identifier, e.g. 7 -> "۷". */
export function formatCount(value: number): string {
  return toPersianDigits(groupInt(value));
}

/** True when an integer amount can still be added without losing precision. */
export function canAddExactly(current: number, addition: number): boolean {
  return (
    Number.isSafeInteger(current) &&
    Number.isSafeInteger(addition) &&
    current <= MAX_SAFE_AMOUNT - addition
  );
}
