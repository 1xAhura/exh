/**
 * Exact integer arithmetic for rial amounts.
 *
 * Financial values must never be computed with floating point. Amounts are
 * stored as JS numbers (the backend uses u64) but every arithmetic operation
 * goes through these guards so that precision loss is impossible: amounts
 * beyond Number.MAX_SAFE_INTEGER are rejected at the input layer.
 */

export const MAX_SAFE_RIAL = Number.MAX_SAFE_INTEGER; // 9,007,199,254,740,991

/** True when the value is a non-negative integer representable exactly. */
export function isSafeAmount(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

/** Parses a digit-only string into a safe integer amount, or null. */
export function parseAmount(raw: string): number | null {
  const digits = raw.replace(/\D/g, "");
  if (digits === "") return null;
  const value = Number(digits);
  return isSafeAmount(value) ? value : null;
}

/** Sums amounts, throwing if the result would lose precision. */
export function sumAmounts(values: readonly number[]): number {
  const total = values.reduce((acc, v) => {
    if (!isSafeAmount(v)) throw new Error(`unsafe amount: ${v}`);
    return acc + v;
  }, 0);
  if (!Number.isSafeInteger(total)) {
    throw new Error("مجموع مبالغ از حد مجاز بزرگ‌تر است");
  }
  return total;
}

/** price - paid, clamped at zero only in presentation contexts. */
export function subtractAmounts(price: number, paid: number): number {
  if (!isSafeAmount(price) || !isSafeAmount(paid)) throw new Error("unsafe amount");
  const result = price - paid;
  if (!Number.isSafeInteger(result)) throw new Error("unsafe difference");
  return result;
}
