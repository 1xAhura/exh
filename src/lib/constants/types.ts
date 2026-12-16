import type { ContractStatus, ContractType, PaymentStatus } from "@/services/tauri/types";

/** Back-end enum variant strings as a local alias for payment UI kinds. */
export type PaymentDraftKind = "Cash" | "BankTransfer" | "Check" | "CarExchange";

export type { ContractStatus, ContractType, PaymentStatus };
