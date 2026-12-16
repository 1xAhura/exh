/**
 * Domain constants: Persian labels and badge tones for backend enums,
 * plus the standard dealership contract conditions.
 *
 * Labels mirror the exact backend enum variants ("Purchase", "Unpaid", ...);
 * never change the variant strings — they must match Rust serialization.
 */

import type {
  ContractStatus,
  ContractType,
  PaymentDraftKind,
} from "@/lib/constants/types";

export interface EnumLabel<T extends string> {
  value: T;
  label: string;
}

export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  Purchase: "خرید",
  Sale: "فروش",
};

export const CONTRACT_TYPE_OPTIONS: EnumLabel<ContractType>[] = [
  { value: "Purchase", label: "خرید" },
  { value: "Sale", label: "فروش" },
];

export const CONTRACT_STATUS_LABELS: Record<ContractStatus, string> = {
  Paid: "تسویه‌شده",
  Unpaid: "تسویه‌نشده",
};

export const CONTRACT_STATUS_OPTIONS: EnumLabel<ContractStatus>[] = [
  { value: "Unpaid", label: "تسویه‌نشده" },
  { value: "Paid", label: "تسویه‌شده" },
];

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  Pending: "در انتظار وصول",
  Completed: "تکمیل‌شده",
  Cancelled: "لغوشده",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentDraftKind, string> = {
  Cash: "نقدی",
  BankTransfer: "انتقال بانکی",
  Check: "چک",
  CarExchange: "تبدیل خودرو",
};

/** Iranian IBAN shape hint (soft warning only — backend has no constraint). */
export const IBAN_PATTERN = /^IR\d{24}$/;
