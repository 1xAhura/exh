/**
 * Canonical payment collection state, derived from the backend model:
 *
 * - Only checks carry a PaymentStatus (inside the BankCheck payload).
 * - Every other method (bank transfer, car exchange) has no status field —
 *   it counts as collected once a paid_at date is recorded, and pending
 *   otherwise. UI screens must use these helpers instead of reading
 *   `payment.status` (which no longer exists on the Payment record).
 */

import type { ISODate, Payment, PaymentMethod, PaymentStatus } from "@/types/domain";

/** The check status of a payment, or null when the method is not a check. */
export function paymentStatusOf(payment: Pick<Payment, "method">): PaymentStatus | null {
  if ("Check" in payment.method) return payment.method.Check.status;
  return null;
}

/** The check number of a payment, or null when absent or not a check. */
export function checkNumberOf(method: PaymentMethod): string | null {
  if ("Check" in method) return method.Check.check_number ?? null;
  return null;
}

/** Lifecycle bucket of a payment: collected, pending or cancelled. */
export function paymentState(
  payment: Pick<Payment, "method" | "paid_at">,
): "collected" | "pending" | "cancelled" {
  const status = paymentStatusOf(payment);
  if (status === "Cancelled") return "cancelled";
  if (status === "Completed") return "collected";
  if (status === "Pending") return "pending";
  // Non-check methods have no status: the paid_at date is the fact of payment.
  return payment.paid_at !== null ? "collected" : "pending";
}

export function isCollected(payment: Pick<Payment, "method" | "paid_at">): boolean {
  return paymentState(payment) === "collected";
}

export function isCancelled(payment: Pick<Payment, "method" | "paid_at">): boolean {
  return paymentState(payment) === "cancelled";
}

/** Extracts the bank-transfer sub-type tag, or null for other methods. */
export function bankTransferTag(method: PaymentMethod): "IbanToIban" | "CardToCard" | null {
  if ("BankTransfer" in method) {
    return "IbanToIban" in method.BankTransfer ? "IbanToIban" : "CardToCard";
  }
  return null;
}

/** Loose payload shape shared by drafts and backend payments for totals math. */
export type PaymentLike = Pick<Payment, "method" | "paid_at"> & { amount: number };

/** A date-bearing payload slice (paid_at may be null while pending). */
export type PaidAt = ISODate | null;
