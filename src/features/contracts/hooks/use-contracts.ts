/**
 * Contract queries.
 * - `list_contracts` powers the list page and dashboard aggregates.
 * - Contract detail is assembled from several real commands:
 *   get_contract + get_person(seller) + get_person(buyer) + get_car, with
 *   payment details filled from the local directory cache when available.
 */

import { useQuery } from "@tanstack/react-query";
import { contractService } from "@/services/tauri";
import type { ContractSummary } from "@/services/tauri/types";
import { assembleContractDetail } from "../services/contract-detail.service";
import type { ContractDetailBundle } from "../types/contract.types";

export function useContractsList() {
  return useQuery<ContractSummary[], unknown>({
    queryKey: ["contracts"],
    queryFn: () => contractService.listContracts(),
  });
}

export function parseContractIdParam(raw: string | undefined): number | null {
  if (!raw) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function useContractDetail(id: number | null) {
  return useQuery<ContractDetailBundle, unknown>({
    queryKey: ["contract", id],
    queryFn: () => assembleContractDetail(id as number),
    enabled: id != null,
    staleTime: 10_000,
  });
}
