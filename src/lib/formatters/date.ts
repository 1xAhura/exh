/**
 * Shared date/time view helpers built on top of the Jalali converter.
 * These keep presentation decisions (fallback text, time rendering) in one place.
 */

import { formatJalaliDate, persianWeekdayName } from "./jalali";
import { toPersianDigits } from "./digits";

/** Persian "today" summary used on the dashboard header. */
export function formatTodaySummary(): string {
  const iso = localTodayIso();
  const long = formatJalaliDate(iso, { long: true, withWeekday: true });
  return long;
}

/** Local-time today as ISO (kept here to avoid importing jalali.ts everywhere). */
export function localTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Backend `NaiveTime` serializes as "HH:MM:SS(.ffffff)". The UI edits plain
 * "HH:MM"; normalize any backend variant to that.
 */
export function normalizeIsoTime(value: string): string {
  return value.slice(0, 5);
}

/** Payload time for `NaiveTime` deserialization: "15:30" -> "15:30:00". */
export function isoTimeToPayload(value: string): string {
  return `${normalizeIsoTime(value)}:00`;
}

/** "۱۵:۳۰" display of a backend time value. */
export function formatTimePersian(value: string | null | undefined): string {
  if (!value) return "—";
  const hhmm = normalizeIsoTime(value);
  return toPersianDigits(hhmm);
}

/** Week-day name of an ISO date, or null. Re-exported for convenience. */
export function weekdayOf(iso: string): string | null {
  return persianWeekdayName(iso);
}

/** Short Jalali date without options noise: "۱۴۰۴/۰۳/۲۵". */
export function shortJalaliDate(iso: string | null | undefined): string {
  return formatJalaliDate(iso);
}
