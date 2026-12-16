/**
 * Persian/Arabic digit normalization.
 *
 * Data entry keyboards frequently produce Persian (۰-۹) or Arabic (٠-٩) digits.
 * Every numeric field in the app normalizes to ASCII digits before parsing, and
 * every display formatter converts back to Persian digits for presentation.
 * This keeps the internal representation and the payload sent to the Rust
 * backend strictly numeric while the UI stays fully Persian.
 */

const PERSIAN_DIGIT_RANGE = /[\u06F0-\u06F9]/g; // ۰-۹
const ARABIC_DIGIT_RANGE = /[\u0660-\u0669]/g; // ٠-٩

function mapToAscii(char: string): string {
  return String.fromCharCode(char.charCodeAt(0) - 0x06f0 + 0x30);
}

function mapArabicToAscii(char: string): string {
  return String.fromCharCode(char.charCodeAt(0) - 0x0660 + 0x30);
}

/** Convert Persian and Arabic digits inside a string to ASCII digits (0-9). */
export function normalizeDigits(input: string): string {
  return input
    .replace(PERSIAN_DIGIT_RANGE, mapToAscii)
    .replace(ARABIC_DIGIT_RANGE, mapArabicToAscii);
}

/** Convert ASCII digits inside a string/number to Persian digits for display. */
export function toPersianDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) =>
    String.fromCharCode(d.charCodeAt(0) - 0x30 + 0x06f0),
  );
}

/** True when the (already normalized) string consists only of ASCII digits. */
export function isAsciiDigits(value: string): boolean {
  return /^[0-9]+$/.test(value);
}
