/**
 * Contract view models and mapping helpers between form values and the exact
 * backend payloads.
 */

import type {
  Contract,
  ContractSummary,
  CreateContract,
  Person,
  Car,
  Payment,
} from "@/services/tauri/types";
import type { ContractFormValues } from "../schemas/contract-form.schema";
import { isoTimeToPayload } from "@/lib/formatters/date";

export interface ContractPaymentRef {
  id: number;
  /** null when the payment details are not known on this device (no backend read command). */
  payment: Payment | null;
}

export interface ContractDetailBundle {
  contract: Contract;
  buyer: Person | null;
  seller: Person | null;
  car: Car | null;
  payments: ContractPaymentRef[];
  missingRefs: Array<{ role: "buyer" | "seller" | "car"; id: number }>;
}

export interface ContractEntityIds {
  sellerId: number;
  buyerId: number;
  carId: number;
}

/**
 * Build the exact `create_contract` payload. Called only after validation,
 * so the non-null assertions below mirror guarantees enforced by the schema.
 */
export function contractFormToCreateContract(
  values: ContractFormValues,
  ids: ContractEntityIds,
  paymentIds: number[],
): CreateContract {
  return {
    buyer_id: ids.buyerId,
    seller_id: ids.sellerId,
    car_id: ids.carId,
    contract_type: values.contractType as NonNullable<ContractFormValues["contractType"]>,
    date: values.date as string,
    price: values.price as number,
    payments: paymentIds,
    status: values.status,
    delivery_date: values.deliveryDate,
    delivery_time: values.deliveryTime ? isoTimeToPayload(values.deliveryTime) : null,
    withdrawal_penalty: values.withdrawalPenalty,
    document_transfer_deadline_days: values.documentTransferDeadlineDays,
  };
}

/** Backend-shaped Contract record right after `create_contract` returns an id. */
export function contractFromCreation(
  id: number,
  payload: CreateContract,
): Contract {
  return { id, ...payload };
}

/** Filter/sort input for the contracts list (all client-side; backend has no query parameters). */
export interface ContractsListFilters {
  search: string;
  status: "all" | "Paid" | "Unpaid";
}

export function applyContractsFilters(
  summaries: ContractSummary[],
  filters: ContractsListFilters,
): ContractSummary[] {
  const search = filters.search.trim();
  let result = summaries;

  if (filters.status !== "all") {
    result = result.filter((item) => item.status === filters.status);
  }

  if (search !== "") {
    const needle = search.replace(/[۰-۹]/g, (d) =>
      String.fromCharCode(d.charCodeAt(0) - 0x06f0 + 0x30),
    );
    result = result.filter((item) => {
      const haystack = [
        String(item.id),
        item.buyer_name ?? "",
        item.seller_name ?? "",
        item.vehicle_type ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle.toLowerCase());
    });
  }

  return [...result].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return b.id - a.id;
  });
}
