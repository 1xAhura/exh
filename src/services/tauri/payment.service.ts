/**
 * Payment domain service — exact wrappers over `create_payment` and
 * `update_payment_status`.
 *
 * Notes verified against lib.rs:
 * - The backend assigns the top-level payment id; nested `BankTransfer` /
 *   `InstallmentCheck` structs keep whatever `id` the client sends. The
 *   frontend always sends 0 for the nested id so it is explicit and consistent.
 * - `Payment.amount` is stored separately from the nested method amounts; the
 *   UI keeps them synchronized by construction (one amount input per record).
 * - There is NO `get_payment` or `list_payments` command; after creation the
 *   payment can only be read back indirectly, so the frontend keeps a local
 *   cache of the exact records it sent (see `stores/directory.store.ts`).
 */

import { invokeCommand } from "./commands";
import type { CreatePayment, PaymentStatus } from "./types";

/** Register a payment; resolves with the backend-assigned id. */
export async function createPayment(payload: CreatePayment): Promise<number> {
  return invokeCommand("create_payment", { payment: payload });
}

/** Update only the status of an existing payment. */
export async function updatePaymentStatus(
  id: number,
  status: PaymentStatus,
): Promise<null> {
  return invokeCommand("update_payment_status", { paymentId: id, status });
}
