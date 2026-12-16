/**
 * Contract money math. All operations are exact integer arithmetic over
 * rial amounts (see utils/integer.ts); floating point is never involved.
 *
 * Semantics (mirrors PaymentStatus on the backend):
 * - Completed payments count toward the collected amount.
 * - Pending payments are commitments not yet collected.
 * - Cancelled payments are excluded everywhere (never double-counted).
 * - Remaining balance = contract price - (collected + pending).
 */

import { subtractAmounts, sumAmounts } from "@/utils/integer";
import type { Payment, PaymentStatus } from "@/types/domain";

export interface ContractTotals {
  collected: number;
  pending: number;
  /** Completed + Pending (Cancelled excluded). */
  committed: number;
  remaining: number;
  /** True when committed payments exceed the contract price. */
  overpaid: boolean;
}

export function computeTotals(price: number, payments: ReadonlyArray<Pick<Payment, "amount" | "status">>): ContractTotals {
  const collected = sumAmounts(payments.filter((p) => p.status === ("Completed" as PaymentStatus)).map((p) => p.amount));
  const pending = sumAmounts(payments.filter((p) => p.status === ("Pending" as PaymentStatus)).map((p) => p.amount));
  const committed = sumAmounts([collected, pending]);
  const remaining = subtractAmounts(price, committed);
  return { collected, pending, committed, remaining, overpaid: remaining < 0 };
}
