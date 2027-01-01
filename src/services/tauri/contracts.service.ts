/**
 * Contract commands — mirrors the contract commands in lib.rs:
 * `list_contracts`, `create_contract`, `update_contract_status`,
 * `update_documents`, `delete_contract`, `get_contract`,
 * `get_contract_summary`, `get_contract_profit`,
 * `get_dealership_profit_summary`, `get_received_commissions`.
 */

import type {
  Contract,
  ContractStatus,
  ContractSummary,
  CreateContract,
  DealershipProfitSummary,
  Documents,
  ProfitReport,
  ReceivedCommissionSummary,
} from "@/types/domain";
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

/**
 * Dealership profit for one contract: (selling price − initial purchase
 * price) + commission percent of the price. Calculated by the backend —
 * the UI only renders the report.
 */
export function getContractProfit(id: number): Promise<ProfitReport> {
  return invoke<ProfitReport>("get_contract_profit", { id });
}

/** Profit aggregates over every contract in the backend. */
export function getDealershipProfitSummary(): Promise<DealershipProfitSummary> {
  return invoke<DealershipProfitSummary>("get_dealership_profit_summary", {});
}

/** Received commissions report source — the settled contracts' commissions,
 *  amounts computed by the backend with the shared commission calculation. */
export function getReceivedCommissions(): Promise<ReceivedCommissionSummary[]> {
  return invoke<ReceivedCommissionSummary[]>("get_received_commissions");
}

export function createContract(contract: CreateContract): Promise<number> {
  return invoke<number>("create_contract", { contract });
}

export function updateContractStatus(contractId: number, status: ContractStatus): Promise<void> {
  return invoke<void>("update_contract_status", { contractId, status });
}

/**
 * Replaces the handover documents of the contract whose documents carry the
 * same id (backend update_documents) — send the full Documents payload.
 */
export function updateDocuments(newDocuments: Documents): Promise<void> {
  return invoke<void>("update_documents", { newDocuments });
}

export function deleteContract(id: number): Promise<void> {
  return invoke<void>("delete_contract", { id });
}
