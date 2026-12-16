/**
 * TypeScript mirrors of the Rust data structures in the Tauri backend (lib.rs).
 *
 * Serialization rules that this file encodes (verified against lib.rs):
 * - Struct field names stay snake_case exactly as declared in Rust (no serde
 *   rename attributes exist in the backend).
 * - Rust `Option<T>` serializes to `T | null` (JSON null, key always present).
 * - Rust `u32`/`u64` map to JS `number`; amounts must be safe integers
 *   (<= Number.MAX_SAFE_INTEGER) to preserve exactness.
 * - chrono `NaiveDate` <-> "YYYY-MM-DD"; `NaiveTime` <-> "HH:MM:SS".
 * - Simple enums serialize as plain strings with the exact Rust variant name
 *   ("Purchase", "Sale", "Paid", "Unpaid", "Pending", "Completed", "Cancelled").
 * - `PaymentMethod` uses serde's default *externally tagged* representation:
 *      Cash                          -> "Cash"
 *      BankTransfer(BankTransfer)    -> { "BankTransfer": { ... } }
 *      Check(InstallmentCheck)       -> { "Check": { ... } }
 *      CarExchange { car_id: u32 }   -> { "CarExchange": { "car_id": 4 } }
 */

import type { IsoDate, IsoTime } from "@/types/common";

/* ------------------------------- entities -------------------------------- */

export interface Person {
  id: number;
  name: string | null;
  father_name: string | null;
  national_id: string | null;
  place_of_issue: string | null;
  address: string | null;
  phone_number: string | null;
}

export interface Car {
  id: number;
  vehicle_type: string | null;
  police_registration_number: string | null;
  engine_number: string | null;
  chassis_number: string | null;
  production_year: string | null;
  color: string | null;
  license_plate: string | null;
}

export interface BankTransfer {
  id: number;
  source_iban: string;
  source_account_holder_name: string;
  destination_iban: string;
  destination_account_holder_name: string;
  amount: number;
  date: IsoDate;
}

export interface InstallmentCheck {
  id: number;
  amount: number;
  payable_to: string;
  national_id: string;
  due_date: IsoDate;
}

export type ContractType = "Purchase" | "Sale";

export type ContractStatus = "Paid" | "Unpaid";

export type PaymentStatus = "Pending" | "Completed" | "Cancelled";

export type PaymentMethod =
  | "Cash"
  | { BankTransfer: BankTransfer }
  | { Check: InstallmentCheck }
  | { CarExchange: { car_id: number } };

export interface Contract {
  id: number;
  buyer_id: number;
  seller_id: number;
  car_id: number;
  contract_type: ContractType;
  date: IsoDate;
  price: number;
  /** Payment ids created via `create_payment` before the contract itself. */
  payments: number[];
  status: ContractStatus;
  delivery_date: IsoDate | null;
  delivery_time: IsoTime | null;
  withdrawal_penalty: number | null;
  document_transfer_deadline_days: number | null;
}

export interface ContractSummary {
  id: number;
  seller_name: string | null;
  buyer_name: string | null;
  vehicle_type: string | null;
  price: number;
  status: ContractStatus;
  date: IsoDate;
}

export interface Payment {
  id: number;
  amount: number;
  method: PaymentMethod;
  paid_at: IsoDate | null;
  status: PaymentStatus;
}

/* ----------------------------- create payloads ---------------------------- */

export interface CreatePerson {
  name: string | null;
  father_name: string | null;
  national_id: string | null;
  place_of_issue: string | null;
  address: string | null;
  phone_number: string | null;
}

export interface CreateCar {
  vehicle_type: string | null;
  police_registration_number: string | null;
  engine_number: string | null;
  chassis_number: string | null;
  production_year: string | null;
  color: string | null;
  license_plate: string | null;
}

export interface CreateContract {
  buyer_id: number;
  seller_id: number;
  car_id: number;
  contract_type: ContractType;
  date: IsoDate;
  price: number;
  payments: number[];
  status: ContractStatus;
  delivery_date: IsoDate | null;
  delivery_time: IsoTime | null;
  withdrawal_penalty: number | null;
  document_transfer_deadline_days: number | null;
}

export interface CreatePayment {
  amount: number;
  method: PaymentMethod;
  paid_at: IsoDate | null;
  status: PaymentStatus;
}

/* ----------------------------- type guards -------------------------------- */

/** True when a `PaymentMethod` is the externally-tagged BankTransfer variant. */
export function isBankTransferMethod(
  method: PaymentMethod,
): method is { BankTransfer: BankTransfer } {
  return typeof method === "object" && "BankTransfer" in method;
}

export function isCheckMethod(
  method: PaymentMethod,
): method is { Check: InstallmentCheck } {
  return typeof method === "object" && "Check" in method;
}

export function isCarExchangeMethod(
  method: PaymentMethod,
): method is { CarExchange: { car_id: number } } {
  return typeof method === "object" && "CarExchange" in method;
}
