/**
 * Persian number-to-words conversion.
 *
 * Used as a data-entry aid: when the employee types a large rial amount from a
 * paper contract, the spelled-out form underneath the field lets them verify
 * the number against the document at a glance.
 *
 * Supports integers in [0, 999,999,999,999,999] (up to بیلیارد / 10^15),
 * which exceeds any realistic vehicle price and covers the full safe range
 * for backend `u64` amounts transported as JSON numbers.
 */

const ONES = ["", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه"];
const TEENS = [
  "ده",
  "یازده",
  "دوازده",
  "سیزده",
  "چهارده",
  "پانزده",
  "شانزده",
  "هفده",
  "هجده",
  "نوزده",
];
const TENS = ["", "", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود"];
const HUNDREDS = [
  "",
  "صد",
  "دویست",
  "سیصد",
  "چهارصد",
  "پانصد",
  "ششصد",
  "هفتصد",
  "هشتصد",
  "نهصد",
];
const SCALES = ["", "هزار", "میلیون", "میلیارد", "بیلیون", "بیلیارد"];

const ZWNJ = "\u200c"; // zero-width non-joiner, used inside compound tens/ones
export const PERSIAN_WORDS_MAX = 999_999_999_999_999;

function threeDigitToWords(n: number): string[] {
  const parts: string[] = [];
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  if (hundreds > 0) parts.push(HUNDREDS[hundreds]);
  if (rest >= 10 && rest < 20) {
    parts.push(TEENS[rest - 10]);
  } else {
    const tens = Math.floor(rest / 10);
    const ones = rest % 10;
    if (tens > 0 && ones > 0) {
      parts.push(`${TENS[tens]}${ZWNJ}و${ONES[ones]}`);
    } else if (tens > 0) {
      parts.push(TENS[tens]);
    } else if (ones > 0) {
      parts.push(ONES[ones]);
    }
  }
  return parts;
}

/** Spell an integer out in Persian words. Throws for out-of-range input. */
export function numberToPersianWords(value: number): string {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error("numberToPersianWords expects a non-negative safe integer");
  }
  if (value > PERSIAN_WORDS_MAX) {
    throw new Error("numberToPersianWords supports integers up to 10^15 - 1");
  }
  if (value === 0) return "صفر";

  const chunks: number[] = [];
  let rest = value;
  while (rest > 0) {
    chunks.push(rest % 1000);
    rest = Math.floor(rest / 1000);
  }

  const parts: string[] = [];
  for (let index = chunks.length - 1; index >= 0; index -= 1) {
    const chunk = chunks[index];
    if (chunk === 0) continue;
    const chunkWords = threeDigitToWords(chunk);
    // Inside a group, hundreds/tens/ones join with " و " (e.g. دویست و پنجاه).
    const chunkText = chunkWords.join(" و ");
    const scale = SCALES[index];
    // Financial style keeps the explicit "یک" (یک هزار, یک میلیون).
    parts.push(scale ? `${chunkText} ${scale}` : chunkText);
  }
  return parts.join(" و ");
}
