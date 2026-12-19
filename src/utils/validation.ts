/**
 * Pure identifier validators used by form schemas.
 *
 * National IDs, phone numbers and IBANs are identifiers: they are normalized
 * from Persian/Arabic digits to Latin digits (with leading zeros preserved)
 * and validated against the official Iranian algorithms.
 */

import { toLatinDigits } from "./format";

/** Normalizes user input: trims, converts Persian/Arabic digits to Latin. */
export function normalizeDigits(input: string): string {
  return toLatinDigits(input).trim();
}

/**
 * Normalizes a decimal input for parsing: Persian/Arabic digits to Latin,
 * and the Iranian decimal styles — «٫» (U+066B) and the common slash form
 * «۰/۵» — to a plain "." so Number() can parse the value.
 */
export function normalizeDecimal(input: string): string {
  return toLatinDigits(input)
    .replace(/٫/g, ".")
    .replace(/(\d)\s*\/\s*(\d)/g, "$1.$2")
    .trim();
}

/**
 * Validates a 10-digit Iranian national ID (کد ملی), including the official
 * checksum: sum of digits[i] * weight (10..2) mod 11 must match the check
 * digit (digit 10). All-same-digit sequences are invalid.
 */
export function isValidNationalId(input: string): boolean {
  const v = normalizeDigits(input);
  if (!/^\d{10}$/.test(v)) return false;
  if (/^(\d)\1{9}$/.test(v)) return false;
  const digits = v.split("").map(Number);
  const sum = digits
    .slice(0, 9)
    .reduce((acc, d, i) => acc + d * (10 - i), 0);
  const remainder = sum % 11;
  const check = digits[9];
  return remainder < 2 ? check === remainder : check === 11 - remainder;
}

/** Validates an Iranian mobile number: 11 digits starting with "09". */
export function isValidIranianMobile(input: string): boolean {
  return /^09\d{9}$/.test(normalizeDigits(input));
}

/**
 * Validates an Iranian IBAN: "IR" + 24 digits (26 characters total) with the
 * ISO 13616 mod-97 check. Digits-only input without the "IR" prefix is also
 * accepted (the prefix is implied in everyday Iranian usage).
 */
export function isValidIban(input: string): boolean {
  let v = normalizeDigits(input).toUpperCase().replace(/[\s-]/g, "");
  if (/^\d{24}$/.test(v)) v = `IR${v}`;
  if (!/^IR\d{24}$/.test(v)) return false;
  // Move the first four characters to the end, replace letters by numbers
  // (A=10 ... Z=35), then compute mod 97 over the whole string.
  const reordered = v.slice(4) + v.slice(0, 4);
  let remainder = 0;
  for (const char of reordered) {
    const value = char >= "A" && char <= "Z" ? char.charCodeAt(0) - 55 : Number(char);
    remainder = (remainder * (value >= 10 ? 100 : 10) + value) % 97;
  }
  return remainder === 1;
}

/** Validates a 16-digit bank card number (digits only, separators ignored). */
export function isValidCardNumber(input: string): boolean {
  return /^\d{16}$/.test(normalizeDigits(input).replace(/[\s-]/g, ""));
}

/** Normalizes a bank card number to its 16-digit form. */
export function normalizeCardNumber(input: string): string {
  return normalizeDigits(input).replace(/[\s-]/g, "");
}

/** Normalizes an IBAN to its canonical "IRxxxxxxxxxxxxxxxxxxxxxxxx" form. */
export function normalizeIban(input: string): string {
  let v = normalizeDigits(input).toUpperCase().replace(/[\s-]/g, "");
  if (/^\d{24}$/.test(v)) v = `IR${v}`;
  return v;
}
