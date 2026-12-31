/**
 * Payment commands — mirrors the payment commands in lib.rs:
 * `list_payments`, `add_contract_payment`, `update_check_status`,
 * `delete_payment`, `get_payment_detail`.
 */

import type { CreatePayment, Payment, PaymentDetail, PaymentStatus } from "@/types/domain";
import { invoke } from "./invoke";

export function listPayments(): Promise<Payment[]> {
  return invoke<Payment[]>("list_payments", {});
}

/**
 * Creates a payment already attached to an existing contract
 * (add_contract_payment). The backend rejects the command when the contract
 * does not exist — a payment never exists without a contract.
 */
export function addContractPayment(contractId: number, payment: CreatePayment): Promise<number> {
  return invoke<number>("add_contract_payment", { contractId, payment });
}

/**
 * Updates the status of a CHECK payment (update_check_status). The backend
 * names the argument installment_id and rejects the command for non-check
 * payments ("payment #N is not a check").
 */
export function updateCheckStatus(paymentId: number, status: PaymentStatus): Promise<void> {
  return invoke<void>("update_check_status", { installmentId: paymentId, status });
}

export function deletePayment(id: number): Promise<void> {
  return invoke<void>("delete_payment", { id });
}

/** Returns the payment facts plus the contract that references it (or null). */
export function getPaymentDetail(id: number): Promise<PaymentDetail> {
  return invoke<PaymentDetail>("get_payment_detail", { id });
}
