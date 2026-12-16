/**
 * Shared Zod primitives for form validation.
 *
 * Convention: empty string -> undefined (so optional backend fields are sent
 * as null after mapping), identifiers are normalized to Latin digits, and
 * money fields are digit-only strings validated against safe-integer bounds.
 */

import { z } from "zod";
import { MAX_SAFE_RIAL } from "./integer";
import { isValidIban, isValidNationalId, isValidIranianMobile, normalizeDigits, normalizeIban } from "./validation";

/** Optional free text; empty input becomes undefined. */
export function optionalText(maxLength = 500) {
  return z
    .string()
    .trim()
    .max(maxLength, `حداکثر ${maxLength} کاراکتر مجاز است`)
    .transform((v) => (v === "" ? undefined : v))
    .optional();
}

/** Required single-line text. */
export function requiredText(maxLength = 200, label = "این فیلد") {
  return z
    .string()
    .trim()
    .min(1, `${label} الزامی است`)
    .max(maxLength, `حداکثر ${maxLength} کاراکتر مجاز است`);
}

/** Optional 10-digit national ID with checksum validation; empty -> undefined. */
export const nationalIdField = z
  .string()
  .transform(normalizeDigits)
  .refine((v) => v === "" || isValidNationalId(v), "کد ملی باید ۱۰ رقم معتبر باشد")
  .transform((v) => (v === "" ? undefined : v))
  .optional();

/** Optional Iranian mobile number; empty -> undefined. */
export const phoneField = z
  .string()
  .transform(normalizeDigits)
  .refine((v) => v === "" || isValidIranianMobile(v), "شماره تماس باید با ۰۹ شروع شده و ۱۱ رقم باشد")
  .transform((v) => (v === "" ? undefined : v))
  .optional();

/** Required 10-digit national ID with checksum validation. */
export const requiredNationalIdField = z
  .string()
  .transform(normalizeDigits)
  .refine((v) => isValidNationalId(v), "کد ملی باید ۱۰ رقم معتبر باشد");

/** Optional IBAN normalized to "IR..." canonical form; empty -> undefined. */
export const ibanField = z
  .string()
  .transform(normalizeIban)
  .refine((v) => v === "" || isValidIban(v), "شماره شبا باید با IR شروع شده و ۲۶ کاراکتر معتبر باشد")
  .transform((v) => (v === "" ? undefined : v))
  .optional();

/** Required IBAN normalized to "IR..." canonical form. */
export const requiredIbanField = z
  .string()
  .transform(normalizeIban)
  .refine((v) => isValidIban(v), "شماره شبا باید با IR شروع شده و ۲۶ کاراکتر معتبر باشد");

/**
 * Money input value: a digit-only string (the RialInput component keeps the
 * raw value). "" is treated as absent; otherwise it must parse to a safe
 * positive integer (rial). The parsed number is the schema output.
 */
export function amountStringField(required: boolean, label: string) {
  return z
    .string()
    .refine(
      (v) => {
        if (v === "") return !required;
        const n = Number(v);
        return Number.isSafeInteger(n) && n > 0 && n <= MAX_SAFE_RIAL;
      },
      required ? `${label} را به ریال و به‌صورت عدد صحیح وارد کنید` : "مبلغ واردشده معتبر نیست",
    )
    .transform((v) => (v === "" ? undefined : Number(v)));
}

/** Digit-only string for day counts (deadline days), optional. */
export const optionalDaysField = z
  .string()
  .refine((v) => v === "" || (/^\d+$/.test(v) && Number(v) > 0 && Number(v) <= 3650), "مهلت باید عددی بین ۱ تا ۳۶۵۰ روز باشد")
  .transform((v) => (v === "" ? undefined : v))
  .optional();
