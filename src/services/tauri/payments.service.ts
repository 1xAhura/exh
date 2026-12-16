/**
 * Payment commands — mirrors `create_payment` and `update_payment_status` in
 * lib.rs. There is no `list_payments`/`get_payment` command on the backend;
 * payment records created through the app are kept in the session store.
 */

import type { CreatePayment, PaymentStatus } from "@/types/domain";
import { invoke } from "./invoke";

export function createPayment(payment: CreatePayment): Promise<number> {
  return invoke<number>("create_payment", { payment });
}

export function updatePaymentStatus(paymentId: number, status: PaymentStatus): Promise<void> {
  return invoke<void>("update_payment_status", { paymentId, status });
}
