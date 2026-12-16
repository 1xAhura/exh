/**
 * Persian labels + badge tones for backend enum values. Centralized so all
 * screens use identical terminology (the wording mirrors the Rust enums).
 */

import { Badge } from "@/components/ui/badge";
import { Banknote, CarFront, Landmark, ScrollText } from "lucide-react";
import type { ContractStatus, ContractType, PaymentMethod, PaymentStatus, StagedMethodTag } from "@/types/domain";

export const CONTRACT_STATUS_LABELS: Record<ContractStatus, string> = {
  Paid: "تسویه‌شده",
  Unpaid: "تسویه‌نشده",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  Pending: "در انتظار",
  Completed: "وصول‌شده",
  Cancelled: "لغو‌شده",
};

export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  Purchase: "خرید",
  Sale: "فروش",
};

export const METHOD_LABELS: Record<StagedMethodTag, string> = {
  Cash: "نقدی",
  BankTransfer: "انتقال بانکی",
  Check: "چک",
  CarExchange: "معاوضه با خودرو",
};

export function contractStatusTone(status: ContractStatus): "success" | "warning" {
  return status === "Paid" ? "success" : "warning";
}

export function paymentStatusTone(status: PaymentStatus): "success" | "info" | "danger" {
  if (status === "Completed") return "success";
  if (status === "Cancelled") return "danger";
  return "info";
}

export function ContractStatusBadge({ status }: { status: ContractStatus }) {
  return <Badge tone={contractStatusTone(status)}>{CONTRACT_STATUS_LABELS[status]}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <Badge tone={paymentStatusTone(status)}>{PAYMENT_STATUS_LABELS[status]}</Badge>;
}

export function PaymentMethodBadge({ method }: { method: PaymentMethod }) {
  if (method === "Cash") return <Badge tone="neutral">{METHOD_LABELS.Cash}</Badge>;
  if ("BankTransfer" in method) return <Badge tone="info">{METHOD_LABELS.BankTransfer}</Badge>;
  if ("Check" in method) return <Badge tone="warning">{METHOD_LABELS.Check}</Badge>;
  return <Badge tone="brand">{METHOD_LABELS.CarExchange}</Badge>;
}

/** Icon for a payment method discriminator. */
export function methodIcon(tag: StagedMethodTag) {
  if (tag === "Cash") return Banknote;
  if (tag === "BankTransfer") return Landmark;
  if (tag === "Check") return ScrollText;
  return CarFront;
}

/** Normalizes an externally tagged PaymentMethod into its discriminator. */
export function methodTag(method: PaymentMethod): StagedMethodTag {
  if (method === "Cash") return "Cash";
  if ("BankTransfer" in method) return "BankTransfer";
  if ("Check" in method) return "Check";
  return "CarExchange";
}
