/**
 * Iranian phone number helpers (soft validation).
 *
 * The backend `phone_number` field is a plain `String`; the UI normalizes
 * digits and shows gentle hints but never blocks saving, since paper contracts
 * sometimes record short numbers, extensions or foreign numbers.
 */

import { normalizeDigits } from "./digits";

/** Strip everything except ASCII digits (after Persian/Arabic normalization). */
export function normalizePhone(raw: string): string {
  return normalizeDigits(raw).replace(/[^0-9]/g, "");
}

/**
 * Hint for suspicious phone patterns, or null when the value looks fine
 * (including empty).
 */
export function phoneHint(raw: string): string | null {
  const normalized = normalizePhone(raw);
  if (normalized === "") return null;
  if (!normalized.startsWith("0")) {
    return "شماره‌های ایرانی معمولاً با «۰» شروع می‌شوند.";
  }
  if (normalized.length !== 10 && normalized.length !== 11) {
    return "طول رایج شماره تماس ۱۰ یا ۱۱ رقم است (مثال: ۰۹۱۲۳۴۵۶۷۸۹).";
  }
  return null;
}
