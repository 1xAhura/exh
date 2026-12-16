/**
 * Contract domain service — exact wrappers over:
 *   list_contracts          -> ContractSummary[]
 *   create_contract         -> u32
 *   get_contract            -> Contract
 *   update_contract_status  -> void  (args: contractId, status)
 *
 * There is no update for the other contract fields and no delete; payments can
 * only be attached at creation time via the `payments: number[]` id list.
 */

import { invokeCommand } from "./commands";
import type { ContractStatus, ContractSummary, CreateContract, Contract } from "./types";

/** List every contract as a backend-computed summary. */
export async function listContracts(): Promise<ContractSummary[]> {
  return invokeCommand("list_contracts");
}

/** Fetch one full contract by id. */
export async function fetchContract(id: number): Promise<Contract> {
  return invokeCommand("get_contract", { id });
}

/** Create a contract; resolves with the backend-assigned id. */
export async function createContract(payload: CreateContract): Promise<number> {
  return invokeCommand("create_contract", { contract: payload });
}

/** Toggle the settlement status of a contract. */
export async function updateContractStatus(
  id: number,
  status: ContractStatus,
): Promise<null> {
  return invokeCommand("update_contract_status", { contractId: id, status });
}
