/**
 * Contract commands — mirrors `list_contracts`, `create_contract`,
 * `update_contract_status` and `get_contract` in lib.rs.
 */

import type { Contract, ContractStatus, ContractSummary, CreateContract } from "@/types/domain";
import { invoke } from "./invoke";

export function listContracts(): Promise<ContractSummary[]> {
  return invoke<ContractSummary[]>("list_contracts", {});
}

export function getContract(id: number): Promise<Contract> {
  return invoke<Contract>("get_contract", { id });
}

export function createContract(contract: CreateContract): Promise<number> {
  return invoke<number>("create_contract", { contract });
}

export function updateContractStatus(contractId: number, status: ContractStatus): Promise<void> {
  return invoke<void>("update_contract_status", { contractId, status });
}
