/**
 * Exact integer helpers for rial amounts.
 *
 * Rust `u64` amounts are transported as JSON numbers. JavaScript numbers are
 * exact integers up to 2^53 - 1 (Number.MAX_SAFE_INTEGER), which comfortably
 * covers realistic rial values (1,000 billion rial = 10^12), but sums must
 * still be guarded so a corrupted input can never silently lose precision.
 */

import { isAsciiDigits, normalizeDigits } from "./digits";

export const MAX_SAFE_AMOUNT = Number.MAX_SAFE_INTEGER;

/** Characters used as (or mistaken for) group separators in Persian/English input. */
const SEPARATOR_CHARS = /[٬,\u066C\u066B\u060C\s\u200f\u200e']/g;

/**
 * Parse a user-typed amount string into an exact non-negative integer.
 * Accepts Persian/Arabic digits, mixed separators and surrounding whitespace.
 * Returns `null` when the input does not represent a valid integer.
 */
export function parseIntSafe(raw: string): number | null {
  const cleaned = normalizeDigits(raw).replace(SEPARATOR_CHARS, "");
  if (cleaned === "") return null;
  if (!isAsciiDigits(cleaned)) return null;
  // Strip leading zeros defensively (01 -> 1) without changing meaning.
  const trimmed = cleaned.replace(/^0+(?=\d)/, "");
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || value < 0) return null;
  return value;
}

/** True when the value is an integer within the exact-arithmetic range. */
export function isSafeAmount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export interface IntSumResult {
  total: number;
  /** True when the sum exceeded the exact-integer range and was clamped. */
  overflow: boolean;
}

/**
 * Sum non-negative integers with overflow detection.
 * The returned total is clamped to Number.MAX_SAFE_INTEGER when the sum
 * exceeds the exact range; `overflow` reports that case so callers can show
 * an explicit warning instead of silently displaying a wrong number.
 */
export function sumInts(values: number[]): IntSumResult {
  let total = 0;
  let overflow = false;
  for (const value of values) {
    if (!Number.isSafeInteger(value) || value < 0) continue;
    if (total > MAX_SAFE_AMOUNT - value) {
      overflow = true;
      total = MAX_SAFE_AMOUNT;
      continue;
    }
    total += value;
  }
  return { total, overflow };
}

/**
 * Format an integer with group separators.
 * `persianDigits` (default true) produces Persian digits with the U+066C
 * Arabic thousands separator, matching the fa-IR convention.
 */
export function groupInt(value: number, persianDigits = true): string {
  if (!Number.isSafeInteger(value) || value < 0) return "";
  if (persianDigits) {
    const formatted = new Intl.NumberFormat("fa-IR", {
      useGrouping: true,
      maximumFractionDigits: 0,
    }).format(value);
    return formatted;
  }
  return new Intl.NumberFormat("en-US", {
    useGrouping: true,
    maximumFractionDigits: 0,
  }).format(value);
}
