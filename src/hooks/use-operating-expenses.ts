/**
 * Data hooks for operating expenses. list_operating_expenses is the
 * directory; the backend deducts their total from contract profits in
 * get_dealership_profit_summary, so mutations also refresh that summary.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createOperatingExpense,
  deleteOperatingExpense,
  listOperatingExpenses,
} from "@/services/tauri/operating-expenses.service";
import type { CreateOperatingExpense } from "@/types/domain";
import { queryKeys } from "@/lib/query-client";
import { toastError, toastSuccess } from "@/stores/toast-store";

/** All operating expenses known to the backend (list_operating_expenses). */
export function useOperatingExpenses() {
  return useQuery({
    queryKey: queryKeys.operatingExpenses,
    queryFn: listOperatingExpenses,
  });
}

/** Creates an operating expense; refreshes the list and the profit summary. */
export function useCreateOperatingExpense(onCreated?: (expenseId: number) => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (expense: CreateOperatingExpense) => createOperatingExpense(expense),
    onSuccess: (id) => {
      qc.invalidateQueries({ queryKey: queryKeys.operatingExpenses });
      qc.invalidateQueries({ queryKey: queryKeys.profitSummary });
      toastSuccess("هزینه ثبت شد", `شناسه هزینه: ${id}`);
      onCreated?.(id);
    },
    onError: (error: Error) => {
      toastError("ثبت هزینه ناموفق بود", error.message);
    },
  });
}

/** Deletes an operating expense; refreshes the list and the profit summary. */
export function useDeleteOperatingExpense(onDeleted?: () => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteOperatingExpense(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: queryKeys.operatingExpenses });
      qc.invalidateQueries({ queryKey: queryKeys.profitSummary });
      toastSuccess("هزینه حذف شد", `شناسه هزینه: ${id}`);
      onDeleted?.();
    },
    onError: (error: Error) => {
      toastError("حذف هزینه ناموفق بود", error.message);
    },
  });
}
