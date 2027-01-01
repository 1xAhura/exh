/**
 * Domain types mirroring the Rust structs in `src-tauri/lib.rs`.
 *
 * Serialization notes (must stay in sync with the backend):
 * - Rust struct fields are serialized with their original snake_case names
 *   (no `#[serde(rename_all)]` is used on the backend).
 * - `NaiveDate` serializes as "YYYY-MM-DD" and `NaiveTime` as "HH:MM:SS".
 * - Rust enums serialize externally tagged: unit variants become plain
 *   strings ("Pending", ...) and data-carrying variants become
 *   nested objects like { BankTransfer: { CardToCard: {...} } },
 *   { Check: {...} } or { CarExchange: { car_id } }.
 * - Tauri command arguments are addressed with camelCase keys on the JS side
 *   (e.g. `payment_id` -> `paymentId`).
 */

/** ISO date string "YYYY-MM-DD" (chrono NaiveDate). */
export type ISODate = string;
/** ISO time string "HH:MM:SS" (chrono NaiveTime). */
export type ISOTime = string;

/** Exact mirror of the Rust `Person` struct. */
export interface Person {
  id: number;
  name: string | null;
  father_name: string | null;
  national_id: string | null;
  place_of_issue: string | null;
  address: string | null;
  phone_number: string | null;
}

/** Exact mirror of the Rust `CreatePerson` struct. */
export type CreatePerson = Omit<Person, "id">;

/** Exact mirror of the Rust `CarOwnership` enum — dealership asset vs consignment. */
export type CarOwnership = "Owned" | "Consigned";

/** Exact mirror of the Rust `InventoryStatus` enum — in stock (available for sale) vs sold. */
export type InventoryStatus = "InStock" | "Sold";

/** Exact mirror of the Rust `Car` struct. */
export interface Car {
  id: number;
  vehicle_type: string | null;
  police_registration_number: string | null;
  engine_number: string | null;
  chassis_number: string | null;
  production_year: string | null;
  color: string | null;
  license_plate: string | null;
  /** Initial purchase price in IRR — basis of the dealership profit calc. */
  purchase_price: number | null;
  /** Ownership classification: dealership asset or consignment vehicle. */
  ownership: CarOwnership;
  /** Inventory status: available for sale, or sold. */
  inventory_status: InventoryStatus;
}

/** Exact mirror of the Rust `CreateCar` struct. */
export type CreateCar = Omit<Car, "id">;

/** Exact mirror of the Rust `IbanToIban` struct (bank transfer via IBAN). */
export interface IbanToIban {
  source_iban: string | null;
  source_account_holder_name: string | null;
  destination_iban: string | null;
  destination_account_holder_name: string | null;
  amount: number;
  date: ISODate;
}

/** Exact mirror of the Rust `CardToCard` struct (bank transfer via card). */
export interface CardToCard {
  source_card_number: string | null;
  source_account_holder_name: string | null;
  destination_card_number: string | null;
  destination_account_holder_name: string | null;
  amount: number;
  date: ISODate;
}

/** Exact mirror of the Rust `BankTransfer` enum (externally tagged). */
export type BankTransfer = { IbanToIban: IbanToIban } | { CardToCard: CardToCard };

/** Exact mirror of the Rust `BankCheck` struct (payload of a check). */
export interface BankCheck {
  amount: number;
  payable_to: string;
  national_id: string;
  due_date: ISODate;
  status: PaymentStatus;
  /** Check number as written on the cheque; null when not recorded. */
  check_number: string | null;
}

/** Exact mirror of the Rust `PaymentMethod` enum (externally tagged).
 *  There is no "Cash" variant; plain money movement is a
 *  BankTransfer (IbanToIban / CardToCard), labelled «نقدی» in the UI. */
export type PaymentMethod =
  | { BankTransfer: BankTransfer }
  | { Check: BankCheck }
  | { CarExchange: { car_id: number } };

/** Exact mirror of the Rust `PaymentStatus` enum — carried only by checks. */
export type PaymentStatus = "Pending" | "Completed" | "Cancelled";

/** Exact mirror of the Rust `Payment` struct (no status: statuses live on checks). */
export interface Payment {
  id: number;
  amount: number;
  method: PaymentMethod;
  paid_at: ISODate | null;
}

/** Exact mirror of the Rust `CreatePayment` struct. */
export type CreatePayment = Omit<Payment, "id">;

/** Exact mirror of the Rust `OperatingExpense` struct (list_operating_expenses). */
export interface OperatingExpense {
  id: number;
  date: ISODate | null;
  description: string | null;
  price: number;
}

/** Exact mirror of the Rust `CreateOperatingExpense` struct. */
export type CreateOperatingExpense = Omit<OperatingExpense, "id">;

/**
 * Exact mirror of the Rust `Documents` struct — the seven items the seller
 * hands over to the buyer with the vehicle. `id` matches the owning
 * contract's id: create_contract stores the payload as-is and
 * update_documents looks the contract up by this id.
 */
export interface Documents {
  id: number;
  vehicle_registration_document: boolean;
  manufacturer_certificate: boolean;
  vehicle_identification_card: boolean;
  fuel_card: boolean;
  spare_key: boolean;
  technical_inspection_certificate: boolean;
  vehicle_insurance_document: boolean;
}

/** The seven handover item flags of `Documents`, without the id. */
export type DocumentItems = Omit<Documents, "id">;

/** Exact mirror of the Rust `ContractStatus` enum. */
export type ContractStatus = "Paid" | "Unpaid";

/** Exact mirror of the Rust `Contract` struct. */
export interface Contract {
  id: number;
  buyer_id: number;
  seller_id: number;
  car_id: number;
  date: ISODate;
  price: number;
  /** Dealership commission percent of the contract price, e.g. 0.5 = 0.5%. */
  commission_percent: number | null;
  payments: number[];
  status: ContractStatus;
  delivery_date: ISODate | null;
  delivery_time: ISOTime | null;
  withdrawal_penalty: number | null;
  document_transfer_deadline_days: number | null;
  documents: Documents;
}

/** Exact mirror of the Rust `CreateContract` struct. */
export type CreateContract = Omit<Contract, "id">;

/** Exact mirror of the Rust `ContractSummary` struct. */
export interface ContractSummary {
  id: number;
  seller_name: string | null;
  buyer_name: string | null;
  vehicle_type: string | null;
  price: number;
  status: ContractStatus;
  date: ISODate;
}

/** Exact mirror of the Rust `PersonSummary` struct (list_people response). */
export interface PersonSummary {
  id: number;
  name: string | null;
  national_id: string | null;
  phone_number: string | null;
}

/** Exact mirror of the Rust `CarSummary` struct (list_cars response). */
export interface CarSummary {
  id: number;
  vehicle_type: string | null;
  production_year: string | null;
  color: string | null;
  license_plate: string | null;
  ownership: CarOwnership;
  inventory_status: InventoryStatus;
}

/** Exact mirror of the Rust `InventoryCarSummary` struct (get_inventory_cars response). */
export interface InventoryCarSummary {
  id: number;
  vehicle_type: string | null;
  production_year: string | null;
  color: string | null;
  license_plate: string | null;
  /** Initial purchase price in IRR. */
  purchase_price: number | null;
  ownership: CarOwnership;
}

/** Exact mirror of the Rust `PaymentDetail` struct (get_payment_detail response). */
export interface PaymentDetail {
  amount: number;
  method: PaymentMethod;
  paid_at: ISODate | null;
  /** Contract that references this payment, or null when unattached. */
  contract_summary: ContractSummary | null;
}

/**
 * Exact mirror of the Rust `ProfitReport` struct (get_contract_profit
 * response). Profit = (selling price − initial purchase price) + commission.
 * When the car has no purchase_price, price_difference and total_profit
 * are null — the report is then only partially computable.
 */
export interface ProfitReport {
  contract_id: number;
  selling_price: number;
  purchase_price: number | null;
  /** Can be negative (sold below purchase price = loss). */
  price_difference: number | null;
  commission_percent: number | null;
  commission_amount: number | null;
  total_profit: number | null;
}

/** Exact mirror of the Rust `DealershipProfitSummary` struct. */
export interface DealershipProfitSummary {
  total_contract_profit: number;
  total_commission: number;
  total_operating_expenses: number;
  /** total_contract_profit − total_operating_expenses (backend-computed). */
  total_profit: number;
}

/** Exact mirror of the Rust `ReceivedCommissionSummary` struct
 *  (get_received_commissions response — settled contracts only). */
export interface ReceivedCommissionSummary {
  contract_id: number;
  seller_name: string | null;
  buyer_name: string | null;
  vehicle_type: string | null;
  contract_price: number;
  /** Commission percent recorded on the contract. */
  commission_percent: number;
  /** Backend-computed commission of the contract price. */
  commission_amount: number;
  /** Contract date — the commission is received with the settled deal. */
  date: ISODate;
}

/** Discriminator tag stored next to a payment staged inside the new-contract wizard. */
export type StagedMethodTag = "BankTransfer" | "Check" | "CarExchange";

/** Which bank-transfer sub-type a draft (or record) uses. */
export type BankTransferTag = "IbanToIban" | "CardToCard";
