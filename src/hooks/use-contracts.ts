/**
 * Data hooks for contracts — the only entity the backend lists.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { createContract, getContract, listContracts, updateContractStatus } from "@/services/tauri/contracts.service";
import type { ContractStatus, CreateContract } from "@/types/domain";
import { queryKeys } from "@/lib/query-client";
import { toastError, toastSuccess } from "@/stores/toast-store";

export function useContracts() {
  return useQuery({
    queryKey: queryKeys.contracts,
    queryFn: listContracts,
  });
}

export function useContract(id: number | null) {
  return useQuery({
    queryKey: queryKeys.contract(id ?? -1),
    queryFn: () => getContract(id as number),
    enabled: id !== null,
    retry: false,
  });
}

export function useContractLookup() {
  return useCallback((id: number) => getContract(id), []);
}

export function useCreateContract(onCreated?: (contractId: number) => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (contract: CreateContract) => createContract(contract),
    onSuccess: (id) => {
      qc.invalidateQueries({ queryKey: queryKeys.contracts });
      toastSuccess("قرارداد ثبت شد", `شناسه قرارداد: ${id}`);
      onCreated?.(id);
    },
    onError: (error: Error) => {
      toastError("ثبت قرارداد ناموفق بود", error.message);
    },
  });
}

export function useUpdateContractStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: ContractStatus }) =>
      updateContractStatus(id, status),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.contracts });
      qc.invalidateQueries({ queryKey: queryKeys.contract(id) });
      toastSuccess("وضعیت قرارداد به‌روزرسانی شد", `شناسه قرارداد: ${id}`);
    },
    onError: (error: Error) => {
      toastError("به‌روزرسانی وضعیت ناموفق بود", error.message);
    },
  });
}
