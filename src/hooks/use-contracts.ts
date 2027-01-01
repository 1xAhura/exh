/**
 * Data hooks for contracts. list_contracts is the directory; get_contract
 * the detail record. Profit reports (get_contract_profit /
 * get_dealership_profit_summary) are backend calculations the UI renders.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import {
  createContract,
  deleteContract,
  getContract,
  getContractProfit,
  getDealershipProfitSummary,
  getReceivedCommissions,
  listContracts,
  updateContractStatus,
  updateDocuments,
} from "@/services/tauri/contracts.service";
import type { ContractStatus, CreateContract, Documents } from "@/types/domain";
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

/** Backend-computed profit breakdown for one contract. */
export function useContractProfit(id: number | null) {
  return useQuery({
    queryKey: queryKeys.contractProfit(id ?? -1),
    queryFn: () => getContractProfit(id as number),
    enabled: id !== null,
    retry: false,
  });
}

/** Dealership-wide profit aggregates, computed by the backend. */
export function useDealershipProfitSummary() {
  return useQuery({
    queryKey: queryKeys.profitSummary,
    queryFn: getDealershipProfitSummary,
  });
}

/** Received commissions report source (get_received_commissions): the
 * commission of every settled contract, computed by the backend. */
export function useReceivedCommissions() {
  return useQuery({
    queryKey: queryKeys.receivedCommissions,
    queryFn: getReceivedCommissions,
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
      qc.invalidateQueries({ queryKey: queryKeys.profitSummary });
      // Wizard-created payments and payment-status choices show up here.
      qc.invalidateQueries({ queryKey: queryKeys.payments });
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

/**
 * Updates the handover documents of a contract (backend update_documents).
 * The Documents id addresses the contract; on success the contract detail
 * query is refetched so the page shows the stored state.
 */
export function useUpdateDocuments() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (newDocuments: Documents) => updateDocuments(newDocuments),
    onSuccess: (_data, newDocuments) => {
      qc.invalidateQueries({ queryKey: queryKeys.contract(newDocuments.id) });
      toastSuccess("مدارک تحویلی به‌روزرسانی شد", `شناسه قرارداد: ${newDocuments.id}`);
    },
    onError: (error: Error) => {
      toastError("به‌روزرسانی مدارک تحویلی ناموفق بود", error.message);
    },
  });
}

export function useDeleteContract(onDeleted?: (id: number) => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteContract(id),
    onSuccess: (_data, id) => {
      qc.removeQueries({ queryKey: queryKeys.contract(id) });
      qc.removeQueries({ queryKey: queryKeys.contractSummary(id) });
      qc.removeQueries({ queryKey: queryKeys.contractProfit(id) });
      qc.invalidateQueries({ queryKey: queryKeys.contracts });
      qc.invalidateQueries({ queryKey: queryKeys.profitSummary });
      toastSuccess("قرارداد حذف شد", `شناسه قرارداد: ${id}`);
      onDeleted?.(id);
    },
    onError: (error: Error) => {
      toastError("حذف قرارداد ناموفق بود", error.message);
    },
  });
}
