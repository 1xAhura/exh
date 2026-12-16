/**
 * Jalali (Solar Hijri) calendar conversion and formatting.
 *
 * The Rust backend stores dates as chrono `NaiveDate` values which serialize
 * to ISO-8601 Gregorian strings ("YYYY-MM-DD"). The interface is Persian, so
 * all dates are entered and displayed in the Jalali calendar while the payload
 * sent to the backend stays Gregorian ISO.
 *
 * The conversion implements the well-known Borkowski/jalaali algorithm used by
 * jalaali-js; correctness is covered by the sandbox verification script
 * (scripts/verify-logic.mjs) against known reference dates.
 */

export interface JalaliDate {
  jy: number;
  jm: number;
  jd: number;
}

export interface GregorianDate {
  gy: number;
  gm: number;
  gd: number;
}

export const JALALI_MONTH_NAMES = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
] as const;

/** Persian week-day names indexed by JS Date#getUTCDay (0 = Sunday). */
export const PERSIAN_WEEKDAY_NAMES = [
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
  "شنبه",
] as const;

const div = (a: number, b: number): number => Math.trunc(a / b);
const mod = (a: number, b: number): number => a - Math.trunc(a / b) * b;

const JALALI_BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097,
  2192, 2262, 2324, 2394, 2456, 3178,
];

interface JalaliCalResult {
  leap: number;
  gy: number;
  march: number;
}

function jalCal(jy: number): JalaliCalResult {
  const breaksLength = JALALI_BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = JALALI_BREAKS[0];
  let jump = 0;

  if (jy < JALALI_BREAKS[0] || jy >= JALALI_BREAKS[breaksLength - 1]) {
    throw new RangeError(`Invalid Jalali year ${jy}`);
  }

  for (let i = 1; i < breaksLength; i += 1) {
    const jm = JALALI_BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }

  let n = jy - jp;
  leapJ += div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;

  return { leap, gy, march };
}

/** Gregorian date -> Julian Day Number (canonical Borkowski/jalaali algorithm). */
function g2d(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4);
  d = d + 752;
  return d;
}

/** Julian Day Number -> Gregorian date. */
function d2g(jdn: number): GregorianDate {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

/** Jalali date -> Julian Day Number. */
function j2d(jy: number, jm: number, jd: number): number {
  const r = jalCal(jy);
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

/** Julian Day Number -> Jalali date. */
function d2j(jdn: number): JalaliDate {
  const gy = d2g(jdn).gy;
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = g2d(gy, 3, r.march);
  let k = jdn - jdn1f;

  if (k >= 0) {
    if (k <= 185) {
      return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 };
}

export function toJalali(gy: number, gm: number, gd: number): JalaliDate {
  return d2j(g2d(gy, gm, gd));
}

export function toGregorian(jy: number, jm: number, jd: number): GregorianDate {
  return d2g(j2d(jy, jm, jd));
}

export function isJalaliLeapYear(jy: number): boolean {
  return jalCal(jy).leap === 0;
}

export function jalaliMonthLength(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaliLeapYear(jy) ? 30 : 29;
}

export function isValidJalaliDate(jy: number, jm: number, jd: number): boolean {
  if (!Number.isInteger(jy) || !Number.isInteger(jm) || !Number.isInteger(jd)) {
    return false;
  }
  if (jy < -61 || jy > 3177) return false;
  if (jm < 1 || jm > 12) return false;
  if (jd < 1) return false;
  return jd <= jalaliMonthLength(jy, jm);
}

/**
 * Convert a Jalali date to the ISO Gregorian string used by the backend.
 * Returns null for invalid input.
 */
export function jalaliToIso(jy: number, jm: number, jd: number): string | null {
  if (!isValidJalaliDate(jy, jm, jd)) return null;
  const g = toGregorian(jy, jm, jd);
  return gregorianToIso(g.gy, g.gm, g.gd);
}

/** Parse a strict ISO date ("YYYY-MM-DD"); returns null on any mismatch. */
export function isoToGregorianParts(iso: string): GregorianDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const gy = Number(match[1]);
  const gm = Number(match[2]);
  const gd = Number(match[3]);
  if (gm < 1 || gm > 12 || gd < 1) return null;
  const probe = new Date(Date.UTC(gy, gm - 1, gd));
  if (
    probe.getUTCFullYear() !== gy ||
    probe.getUTCMonth() !== gm - 1 ||
    probe.getUTCDate() !== gd
  ) {
    return null;
  }
  return { gy, gm, gd };
}

function gregorianToIso(gy: number, gm: number, gd: number): string {
  const mm = String(gm).padStart(2, "0");
  const dd = String(gd).padStart(2, "0");
  return `${gy}-${mm}-${dd}`;
}

/** ISO Gregorian ("YYYY-MM-DD") -> Jalali parts. Returns null when invalid. */
export function isoToJalali(iso: string): JalaliDate | null {
  const g = isoToGregorianParts(iso);
  if (!g) return null;
  return toJalali(g.gy, g.gm, g.gd);
}

/** Local-time "today" as an ISO string (desktop app runs in local timezone). */
export function todayIso(): string {
  const now = new Date();
  return gregorianToIso(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export interface JalaliFormatOptions {
  /** "۲۵ خرداد ۱۴۰۴" instead of "۱۴۰۴/۰۳/۲۵". */
  long?: boolean;
  /** Include the week-day name (long format only): "شنبه، ۲۵ خرداد ۱۴۰۴". */
  withWeekday?: boolean;
  /** Render digits as Persian numerals (default true). */
  persianDigits?: boolean;
}

/**
 * Format an ISO Gregorian date for Persian display in the Jalali calendar.
 * Returns "—" for null/unparseable input.
 */
export function formatJalaliDate(
  iso: string | null | undefined,
  options?: JalaliFormatOptions,
): string {
  if (!iso) return "—";
  const jalali = isoToJalali(iso);
  if (!jalali) return iso;
  const { long, withWeekday, persianDigits = true } = options ?? {};

  const pad = (n: number) => String(n).padStart(2, "0");
  let output: string;
  if (long) {
    output = `${jalali.jd} ${JALALI_MONTH_NAMES[jalali.jm - 1]} ${jalali.jy}`;
    if (withWeekday) {
      const weekday = persianWeekdayName(iso);
      if (weekday) output = `${weekday}، ${output}`;
    }
  } else {
    output = `${jalali.jy}/${pad(jalali.jm)}/${pad(jalali.jd)}`;
  }
  return persianDigits ? toPersianDigitsSafe(output) : output;
}

function toPersianDigitsSafe(text: string): string {
  return text.replace(/[0-9]/g, (d) =>
    String.fromCharCode(d.charCodeAt(0) - 0x30 + 0x06f0),
  );
}

/** Persian week-day name for an ISO date; null when invalid. */
export function persianWeekdayName(iso: string): string | null {
  const g = isoToGregorianParts(iso);
  if (!g) return null;
  const day = new Date(Date.UTC(g.gy, g.gm - 1, g.gd)).getUTCDay();
  return PERSIAN_WEEKDAY_NAMES[day];
}

/** Gregorian fallback string for tooltips/debugging: "2025-06-15". */
export function formatGregorianIso(iso: string | null | undefined): string {
  return iso && isoToGregorianParts(iso) ? iso : "—";
}
