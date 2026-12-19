/**
 * Contract money math. All operations are exact integer arithmetic over
 * rial amounts (see utils/integer.ts); floating point is never involved.
 *
 * Collection semantics (see utils/payment-state.ts):
 * - Checks follow their own status (Completed / Pending / Cancelled).
 * - Other methods are collected once a paid_at date is recorded, pending
 *   otherwise; they can never be cancelled.
 * - Remaining balance = contract price - (collected + pending).
 */

import { subtractAmounts, sumAmounts } from "@/utils/integer";
import { paymentState } from "@/utils/payment-state";
import type { Payment } from "@/types/domain";

export interface ContractTotals {
  collected: number;
  pending: number;
  /** Collected + pending (cancelled excluded). */
  committed: number;
  remaining: number;
  /** True when committed payments exceed the contract price. */
  overpaid: boolean;
}

export function computeTotals(
  price: number,
  payments: ReadonlyArray<Pick<Payment, "amount" | "method" | "paid_at">>,
): ContractTotals {
  const collected = sumAmounts(payments.filter((p) => paymentState(p) === "collected").map((p) => p.amount));
  const pending = sumAmounts(payments.filter((p) => paymentState(p) === "pending").map((p) => p.amount));
  const committed = sumAmounts([collected, pending]);
  const remaining = subtractAmounts(price, committed);
  return { collected, pending, committed, remaining, overpaid: remaining < 0 };
}
