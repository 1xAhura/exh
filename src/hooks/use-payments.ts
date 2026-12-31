/**
 * Data hooks for payments. The backend (list_payments) is the source of
 * truth for the directory; get_payment_detail adds the owning-contract
 * summary for any payment. Payments are created only through
 * add_contract_payment — always attached to an existing contract.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addContractPayment,
  updateCheckStatus,
  deletePayment,
  getPaymentDetail,
  listPayments,
} from "@/services/tauri/payments.service";
import type { CreatePayment, Payment, PaymentStatus } from "@/types/domain";
import { queryKeys } from "@/lib/query-client";
import { toastError, toastSuccess } from "@/stores/toast-store";

/** All payments known to the backend (list_payments). */
export function usePayments() {
  return useQuery({
    queryKey: queryKeys.payments,
    queryFn: listPayments,
  });
}

/** Payment facts + the contract referencing it (get_payment_detail). */
export function usePaymentDetail(id: number | null) {
  return useQuery({
    queryKey: queryKeys.paymentDetail(id ?? -1),
    queryFn: () => getPaymentDetail(id as number),
    enabled: id !== null,
    retry: false,
  });
}

/** Finds a payment inside the loaded payments list (undefined while loading). */
export function usePaymentFromList(id: number | null): Payment | undefined {
  const { data } = usePayments();
  if (!data || id === null) return undefined;
  return data.find((p) => p.id === id);
}

/**
 * Creates a payment attached to an existing contract (add_contract_payment).
 * The payments list and the contract detail are invalidated so the updated
 * totals and payment tables show the new payment immediately.
 */
export function useAddContractPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ contractId, payment }: { contractId: number; payment: CreatePayment }) =>
      addContractPayment(contractId, payment),
    onSuccess: (id, { contractId }) => {
      qc.invalidateQueries({ queryKey: queryKeys.payments });
      qc.invalidateQueries({ queryKey: queryKeys.contract(contractId) });
      toastSuccess("پرداخت ثبت شد", `شناسه پرداخت: ${id}`);
    },
    onError: (error: Error) => {
      toastError("ثبت پرداخت ناموفق بود", error.message);
    },
  });
}

/**
 * Settles or cancels a CHECK payment (update_check_status). Only checks
 * carry a status in the backend — the callers show these actions for
 * checks only.
 */
export function useUpdateCheckStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: PaymentStatus }) =>
      updateCheckStatus(id, status),
    onSuccess: (_data, { id, status }) => {
      qc.invalidateQueries({ queryKey: queryKeys.payments });
      qc.invalidateQueries({ queryKey: queryKeys.paymentDetail(id) });
      toastSuccess(
        "وضعیت چک به‌روزرسانی شد",
        `شناسه پرداخت: ${id} — ${status === "Completed" ? "وصول‌شده" : status === "Cancelled" ? "لغو‌شده" : "در انتظار"}`,
      );
    },
    onError: (error: Error) => {
      toastError("به‌روزرسانی وضعیت ناموفق بود", error.message);
    },
  });
}

export function useDeletePayment(onDeleted?: () => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deletePayment(id),
    onSuccess: (_data, id) => {
      qc.removeQueries({ queryKey: queryKeys.paymentDetail(id) });
      // The backend also detaches the payment from its contract.
      qc.invalidateQueries({ queryKey: queryKeys.payments });
      // Refresh every cached contract detail (["contract", id] prefix).
      qc.invalidateQueries({ queryKey: ["contract"] });
      qc.invalidateQueries({ queryKey: queryKeys.contracts });
      toastSuccess("پرداخت حذف شد", `شناسه پرداخت: ${id}`);
      onDeleted?.();
    },
    onError: (error: Error) => {
      toastError("حذف پرداخت ناموفق بود", error.message);
    },
  });
}
