/**
 * Data hooks for payments. There is no backend list/get for payments, so the
 * session store (fed by our own create calls) is the only payment directory;
 * status changes go through the backend and are mirrored into the store.
 */

import { useMutation } from "@tanstack/react-query";
import { useMemo } from "react";
import { createPayment, updatePaymentStatus } from "@/services/tauri/payments.service";
import type { CreatePayment, Payment, PaymentStatus } from "@/types/domain";
import { useSessionStore, sessionPayments } from "@/stores/session-store";
import { toastError, toastSuccess } from "@/stores/toast-store";

export function useKnownPayments(): Payment[] {
  const payments = useSessionStore((s) => s.payments);
  return useMemo(() => sessionPayments(payments), [payments]);
}

export function useSessionPayment(id: number | null) {
  return useSessionStore((s) => (id === null ? undefined : s.payments[id]));
}

/**
 * Creates a payment and stores the exact record the backend now holds
 * (backend assigns only the id; everything else is echoed as sent).
 */
export function useCreatePayment(onCreated?: (paymentId: number) => void) {
  const addPayment = useSessionStore((s) => s.addPayment);
  return useMutation({
    mutationFn: (payment: CreatePayment) => createPayment(payment),
    onSuccess: (id, payload) => {
      addPayment({ id, ...payload });
      toastSuccess("پرداخت ثبت شد", `شناسه پرداخت: ${id}`);
      onCreated?.(id);
    },
    onError: (error: Error) => {
      toastError("ثبت پرداخت ناموفق بود", error.message);
    },
  });
}

export function useUpdatePaymentStatus() {
  const update = useSessionStore((s) => s.updatePaymentStatus);
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: PaymentStatus }) =>
      updatePaymentStatus(id, status),
    onSuccess: (_data, { id, status }) => {
      update(id, status);
      toastSuccess("وضعیت پرداخت به‌روزرسانی شد", `شناسه پرداخت: ${id}`);
    },
    onError: (error: Error) => {
      toastError("به‌روزرسانی وضعیت ناموفق بود", error.message);
    },
  });
}
