/**
 * Contract/payment status mutations — the only two update commands the
 * backend exposes. Both invalidate the affected queries and update the local
 * payment cache when the record is known.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toaster";
import { contractService, paymentService, toUserMessage } from "@/services/tauri";
import type { ContractStatus, PaymentStatus } from "@/services/tauri/types";
import { useDirectoryStore, getDirectorySnapshot } from "@/stores/directory.store";
import { formatCount } from "@/lib/formatters/money";
import { CONTRACT_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/constants/labels";

export function useUpdateContractStatus() {
  const queryClient = useQueryClient();

  return useMutation<null, unknown, { id: number; status: ContractStatus }>({
    mutationFn: ({ id, status }) => contractService.updateContractStatus(id, status),
    onSuccess: (_result, variables) => {
      toast.success(
        `وضعیت قرارداد ${formatCount(variables.id)} به «${CONTRACT_STATUS_LABELS[variables.status]}» تغییر یافت.`,
      );
      queryClient.invalidateQueries({ queryKey: ["contract", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
    },
    onError: (error) => {
      console.error("update_contract_status failed:", error);
      toast.error(toUserMessage(error));
    },
  });
}

export function useUpdatePaymentStatus() {
  const queryClient = useQueryClient();
  const upsertPayment = useDirectoryStore((s) => s.upsertPayment);

  return useMutation<null, unknown, { id: number; status: PaymentStatus }>({
    mutationFn: ({ id, status }) => paymentService.updatePaymentStatus(id, status),
    onSuccess: (_result, variables) => {
      // Update the local cache so the UI reflects the new status instantly.
      const cached = getDirectorySnapshot().payments[variables.id];
      if (cached) {
        upsertPayment({ ...cached, status: variables.status });
      }
      toast.success(
        `وضعیت پرداخت ${formatCount(variables.id)} به «${PAYMENT_STATUS_LABELS[variables.status]}» تغییر یافت.`,
      );
      queryClient.invalidateQueries({ queryKey: ["contract"] });
    },
    onError: (error) => {
      console.error("update_payment_status failed:", error);
      toast.error(toUserMessage(error));
    },
  });
}
