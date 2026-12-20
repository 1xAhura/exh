/**
 * Persian labels + badge tones for backend enum values. Centralized so all
 * screens use identical terminology (the wording mirrors the Rust enums).
 *
 * Note: the backend no longer has a "Cash" payment method — plain money
 * movement is a BankTransfer (IbanToIban / CardToCard) labelled «نقدی».
 */

import { Badge } from "@/components/ui/badge";
import { CarFront, Landmark, ScrollText } from "lucide-react";
import type { ContractStatus, DocumentItems, PaymentMethod, PaymentStatus, StagedMethodTag, BankTransferTag } from "@/types/domain";
import { paymentStatusOf } from "@/utils/payment-state";

export const CONTRACT_STATUS_LABELS: Record<ContractStatus, string> = {
  Paid: "تسویه‌شده",
  Unpaid: "تسویه‌نشده",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  Pending: "در انتظار",
  Completed: "وصول‌شده",
  Cancelled: "لغو‌شده",
};

/**
 * Persian labels for the five handover items (Rust `Documents` flags) the
 * seller hands over to the buyer with the vehicle.
 */
export const DOCUMENT_ITEM_LABELS: Record<keyof DocumentItems, string> = {
  vehicle_registration_document: "برگ سبز",
  manufacturer_certificate: "برگ کمپانی",
  vehicle_identification_card: "کارت خودرو",
  fuel_card: "کارت سوخت",
  spare_key: "سوئیچ یدک",
};

/** Stable display order of the handover items. */
export const DOCUMENT_ITEM_ORDER = [
  "vehicle_registration_document",
  "manufacturer_certificate",
  "vehicle_identification_card",
  "fuel_card",
  "spare_key",
] as const satisfies ReadonlyArray<keyof DocumentItems>;

export const METHOD_LABELS: Record<StagedMethodTag, string> = {
  BankTransfer: "نقدی",
  Check: "چک",
  CarExchange: "معاوضه",
};

export const BANK_TRANSFER_TYPE_LABELS: Record<BankTransferTag, string> = {
  IbanToIban: "شبا به شبا",
  CardToCard: "کارت به کارت",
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

/** Status badge for a payment — checks only; other methods have no status. */
export function PaymentStateBadge({ payment }: { payment: { method: PaymentMethod; paid_at: string | null } }) {
  const status = paymentStatusOf(payment);
  if (status === null) {
    return <span className="text-ink-3">—</span>;
  }
  return <PaymentStatusBadge status={status} />;
}

export function PaymentMethodBadge({ method }: { method: PaymentMethod }) {
  if ("BankTransfer" in method) return <Badge tone="info">{METHOD_LABELS.BankTransfer}</Badge>;
  if ("Check" in method) return <Badge tone="warning">{METHOD_LABELS.Check}</Badge>;
  return <Badge tone="brand">{METHOD_LABELS.CarExchange}</Badge>;
}

/** Icon for a payment method discriminator. */
export function methodIcon(tag: StagedMethodTag) {
  if (tag === "BankTransfer") return Landmark;
  if (tag === "Check") return ScrollText;
  return CarFront;
}

/** Normalizes an externally tagged PaymentMethod into its discriminator. */
export function methodTag(method: PaymentMethod): StagedMethodTag {
  if ("BankTransfer" in method) return "BankTransfer";
  if ("Check" in method) return "Check";
  return "CarExchange";
}
