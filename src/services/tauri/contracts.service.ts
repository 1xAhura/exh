/**
 * Contract commands — mirrors the contract commands in lib.rs:
 * `list_contracts`, `create_contract`, `update_contract_status`,
 * `delete_contract`, `get_contract`, `get_contract_summary`.
 */

import type { Contract, ContractStatus, ContractSummary, CreateContract } from "@/types/domain";
import { invoke } from "./invoke";

export function listContracts(): Promise<ContractSummary[]> {
  return invoke<ContractSummary[]>("list_contracts", {});
}

export function getContract(id: number): Promise<Contract> {
  return invoke<Contract>("get_contract", { id });
}

export function getContractSummary(id: number): Promise<ContractSummary> {
  return invoke<ContractSummary>("get_contract_summary", { id });
}

export function createContract(contract: CreateContract): Promise<number> {
  return invoke<number>("create_contract", { contract });
}

export function updateContractStatus(contractId: number, status: ContractStatus): Promise<void> {
  return invoke<void>("update_contract_status", { contractId, status });
}

export function deleteContract(id: number): Promise<void> {
  return invoke<void>("delete_contract", { id });
}
