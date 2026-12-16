/**
 * Financial summary math for mixed payment arrangements.
 *
 * Semantics (deliberate, documented):
 * - "Registered" coverage sums EVERY non-cancelled payment regardless of
 *   status: registering a check means the dealer accepted it, but the money
 *   has not necessarily arrived — that is why completed/pending are shown
 *   separately.
 * - Cancelled payments never count toward coverage.
 * - All arithmetic is exact integer addition with an overflow guard; rial
 *   values never touch floating point.
 */

import { sumInts } from "@/lib/formatters/number";
import type { PaymentStatus } from "@/services/tauri/types";
import type { PaymentDraftKind } from "@/lib/constants/types";

export interface PaymentLike {
  amount: number | null;
  status: PaymentStatus;
  kind: PaymentDraftKind;
}

export interface PaymentCoverage {
  /** Sum of non-cancelled registered payments. */
  registered: number;
  completed: number;
  pending: number;
  cancelled: number;
  /** price − registered; null when the price is unknown. */
  remaining: number | null;
  /** True when registered coverage exceeds the contract price. */
  overpaid: boolean;
  byMethod: Record<PaymentDraftKind, number>;
  /** True when the exact-integer sum overflowed (data-entry anomaly). */
  overflow: boolean;
}

const EMPTY_BY_METHOD: Record<PaymentDraftKind, number> = {
  Cash: 0,
  BankTransfer: 0,
  Check: 0,
  CarExchange: 0,
};

export function computePaymentCoverage(
  payments: PaymentLike[],
  price: number | null,
): PaymentCoverage {
  const active = payments.filter((p) => p.status !== "Cancelled" && p.amount != null);
  const byMethod: Record<PaymentDraftKind, number> = { ...EMPTY_BY_METHOD };

  const registeredSum = sumInts(active.map((p) => p.amount as number));
  for (const payment of active) {
    byMethod[payment.kind] += payment.amount as number;
  }

  const completedSum = sumInts(
    payments.filter((p) => p.status === "Completed" && p.amount != null).map((p) => p.amount as number),
  ).total;
  const pendingSum = sumInts(
    payments.filter((p) => p.status === "Pending" && p.amount != null).map((p) => p.amount as number),
  ).total;
  const cancelledSum = sumInts(
    payments.filter((p) => p.status === "Cancelled" && p.amount != null).map((p) => p.amount as number),
  ).total;

  const remaining = price == null ? null : price - registeredSum.total;
  return {
    registered: registeredSum.total,
    completed: completedSum,
    pending: pendingSum,
    cancelled: cancelledSum,
    remaining,
    overpaid: remaining != null && remaining < 0,
    byMethod,
    overflow: registeredSum.overflow,
  };
}
