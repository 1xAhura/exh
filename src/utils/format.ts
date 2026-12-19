/**
 * Persian display formatting utilities.
 *
 * Rules:
 * - Money and general numbers are shown with Persian digits and the Persian
 *   thousands separator "٬" (U+066C).
 * - Identifiers (national IDs, phone numbers, IBANs, plate numbers) stay in
 *   Latin digits so leading zeros and character order are never altered.
 * - Backend values are never mutated; these helpers only format for display.
 */

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"] as const;

import { isoToJalali, jalaliDateNumeric, jalaliMonthName, jalaliWeekday, jalaliWeekdayNames } from "./jalali";

/** Converts Latin/Arabic-Indic digits in a string to Latin "0"-"9". */
export function toLatinDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (c) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(c)))
    .replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)));
}

/** Converts every Latin digit in a value to the matching Persian digit glyph. */
export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

/** Groups an all-digit string with "٬" every three digits from the right. */
export function groupDigits(digits: string): string {
  if (!/^\d+$/.test(digits)) return digits;
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, "٬");
}

/**
 * Formats an integer amount in rials, e.g. 12500000 -> "۱۲٬۵۰۰٬۰۰۰ ریال".
 * The input must be a safe integer (see utils/integer.ts).
 */
export function formatRial(amount: number): string {
  if (!Number.isSafeInteger(amount) || amount < 0) return "—";
  return `${toPersianDigits(groupDigits(String(amount)))} ریال`;
}

/**
 * Formats a signed rial amount, e.g. 50,000,000 -> "۵۰٬۰۰۰٬۰۰۰ ریال" and
 * -50,000,000 -> "⁦−۵۰٬۰۰۰٬۰۰۰⁩ ریال". The digits of the absolute value are
 * grouped exactly like every other amount, and the negative sign is the true
 * minus (U+2212) wrapped in an LTR bidi isolate (U+2066…U+2069) so the RTL
 * layout keeps the sign on the left of the digits and the "٬" grouping stays
 * intact instead of collapsing.
 */
export function formatRialSigned(amount: number): string {
  if (!Number.isSafeInteger(amount)) return "—";
  const grouped = groupDigits(String(Math.abs(amount)));
  const number = amount < 0 ? `\u2066\u2212${grouped}\u2069` : grouped;
  return `${toPersianDigits(number)} ریال`;
}

/** Formats a bare integer (counts, days) with Persian digits. */
export function formatNumber(value: number): string {
  if (!Number.isSafeInteger(value)) return "—";
  return toPersianDigits(groupDigits(String(value)));
}

/** "YYYY-MM-DD" -> "۱۴۰۵/۰۹/۲۵" (Jalali, Persian digits). */
export function formatDate(iso: string): string {
  const j = isoToJalali(iso);
  if (!j) return iso;
  return toPersianDigits(jalaliDateNumeric(j.jy, j.jm, j.jd));
}

/** "YYYY-MM-DD" -> "۲۵ آذر ۱۴۰۵" (Jalali, long form). */
export function formatDateLong(iso: string): string {
  const j = isoToJalali(iso);
  if (!j) return iso;
  return `${toPersianDigits(j.jd)} ${jalaliMonthName(j.jm)} ${toPersianDigits(j.jy)}`;
}

/** "YYYY-MM-DD" -> "پنجشنبه ۲۵ آذر ۱۴۰۵". */
export function formatDateWithWeekday(iso: string): string {
  const j = isoToJalali(iso);
  if (!j) return iso;
  const wd = jalaliWeekday(j.jy, j.jm, j.jd);
  return `${jalaliWeekdayNames()[wd]} ${toPersianDigits(j.jd)} ${jalaliMonthName(j.jm)} ${toPersianDigits(j.jy)}`;
}

/** "HH:MM:SS" -> "۰۹:۳۰" (Persian digits, seconds dropped for display). */
export function formatTime(time: string): string {
  const m = /^(\d{2}):(\d{2})/.exec(time);
  if (!m) return time;
  return toPersianDigits(`${m[1]}:${m[2]}`);
}
