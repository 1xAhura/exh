/**
 * Jalali (Solar Hijri) <-> Gregorian date conversion.
 *
 * The backend stores dates as Gregorian ISO strings ("YYYY-MM-DD", chrono
 * `NaiveDate`). Jalali conversion is a pure display convention: it never
 * changes the underlying value sent to or received from the backend.
 *
 * Algorithm: the standard 33-year-cycle algorithm used by `jalaali-js`
 * (Kazimierz M. Borkowski / Behrooz Nejatpour), ported to TypeScript.
 */

const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097,
  2192, 2262, 2324, 2394, 2456, 3178,
] as const;

const MONTH_NAMES = [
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

const WEEKDAY_NAMES = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"] as const;

interface JalaliCal {
  leap: number;
  gy: number;
  march: number;
}

function div(a: number, b: number): number {
  return ~~(a / b);
}

function mod(a: number, b: number): number {
  return a - ~~(a / b) * b;
}

function jalCal(jy: number): JalaliCal {
  const bl = BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp: number = BREAKS[0];
  if (jy < jp || jy >= BREAKS[bl - 1]) {
    throw new Error(`Jalali year ${jy} out of range`);
  }
  let jump = 0;
  for (let i = 1; i < bl; i += 1) {
    const jm = BREAKS[i];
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

function g2d(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn: number): { gy: number; gm: number; gd: number } {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

function j2d(jy: number, jm: number, jd: number): number {
  const cal = jalCal(jy);
  return g2d(cal.gy, 3, cal.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

function d2j(jdn: number): { jy: number; jm: number; jd: number } {
  const gy = d2g(jdn).gy;
  let jy = gy - 621;
  const cal = jalCal(jy);
  const jdn1f = g2d(gy, 3, cal.march);
  let k = jdn - jdn1f;
  if (k >= 0) {
    if (k <= 185) {
      const jm = 1 + div(k, 31);
      const jd = mod(k, 31) + 1;
      return { jy, jm, jd };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (cal.leap === 1) k += 1;
  }
  const jm = 7 + div(k, 30);
  const jd = mod(k, 30) + 1;
  return { jy, jm, jd };
}

export function isJalaliLeap(jy: number): boolean {
  return jalCal(jy).leap === 0;
}

/** Number of days in a Jalali month (months 7-11 have 30, month 12 is 29/30). */
export function jalaliMonthLength(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaliLeap(jy) ? 30 : 29;
}

export function toJalali(gy: number, gm: number, gd: number): { jy: number; jm: number; jd: number } {
  return d2j(g2d(gy, gm, gd));
}

export function toGregorian(jy: number, jm: number, jd: number): { gy: number; gm: number; gd: number } {
  return d2g(j2d(jy, jm, jd));
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/** "2026-12-16" -> Jalali parts. Returns null for invalid/empty input. */
export function isoToJalali(iso: string): { jy: number; jm: number; jd: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const gy = Number(m[1]);
  const gm = Number(m[2]);
  const gd = Number(m[3]);
  const probe = `${gy}-${pad2(gm)}-${pad2(gd)}`;
  if (new Date(Date.UTC(gy, gm - 1, gd)).toISOString().slice(0, 10) !== probe) return null;
  return toJalali(gy, gm, gd);
}

/** Jalali parts -> Gregorian ISO string "YYYY-MM-DD". Returns null if invalid. */
export function jalaliToISO(jy: number, jm: number, jd: number): string | null {
  if (jm < 1 || jm > 12) return null;
  if (jd < 1 || jd > jalaliMonthLength(jy, jm)) return null;
  const g = toGregorian(jy, jm, jd);
  return `${g.gy}-${pad2(g.gm)}-${pad2(g.gd)}`;
}

/** Today's date as Gregorian ISO string (local time). */
export function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

/** Today's date as Jalali parts. */
export function todayJalali(): { jy: number; jm: number; jd: number } {
  const parts = isoToJalali(todayISO());
  if (!parts) throw new Error("unreachable: todayISO is always valid");
  return parts;
}

/** Default report range: the current Jalali month, from its first to its last day. */
export function currentMonthRange(): { start: string | null; end: string | null } {
  const today = todayJalali();
  return {
    start: jalaliToISO(today.jy, today.jm, 1),
    end: jalaliToISO(today.jy, today.jm, jalaliMonthLength(today.jy, today.jm)),
  };
}

/** Day of week (0 = Saturday ... 6 = Friday) for a Jalali date. */
export function jalaliWeekday(jy: number, jm: number, jd: number): number {
  const g = toGregorian(jy, jm, jd);
  // JS getUTCDay: 0 = Sunday ... 6 = Saturday
  const jsDay = new Date(Date.UTC(g.gy, g.gm - 1, g.gd)).getUTCDay();
  return (jsDay + 1) % 7;
}

export function jalaliMonthName(jm: number): string {
  return MONTH_NAMES[jm - 1];
}

export function jalaliWeekdayNames(): readonly string[] {
  return WEEKDAY_NAMES;
}

export function jalaliDateNumeric(jy: number, jm: number, jd: number): string {
  return `${jy}/${pad2(jm)}/${pad2(jd)}`;
}
