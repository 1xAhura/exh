/**
 * Payment commands — mirrors the payment commands in lib.rs:
 * `list_payments`, `create_payment`, `update_payment_status`,
 * `delete_payment`, `get_payment_detail`.
 */

import type { CreatePayment, Payment, PaymentDetail, PaymentStatus } from "@/types/domain";
import { invoke } from "./invoke";

export function listPayments(): Promise<Payment[]> {
  return invoke<Payment[]>("list_payments", {});
}

export function createPayment(payment: CreatePayment): Promise<number> {
  return invoke<number>("create_payment", { payment });
}

export function updatePaymentStatus(paymentId: number, status: PaymentStatus): Promise<void> {
  return invoke<void>("update_payment_status", { paymentId, status });
}

export function deletePayment(id: number): Promise<void> {
  return invoke<void>("delete_payment", { id });
}

/** Returns the payment facts plus the contract that references it (or null). */
export function getPaymentDetail(id: number): Promise<PaymentDetail> {
  return invoke<PaymentDetail>("get_payment_detail", { id });
}
