/**
 * Payment badges (method + status) with consistent Persian labels and tones.
 */

import { Badge } from "@/components/ui/badge";
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/constants/labels";
import type { PaymentDraftKind } from "@/lib/constants/types";
import type { PaymentStatus } from "@/services/tauri/types";
import { cn } from "@/lib/utils";

const METHOD_VARIANTS: Record<PaymentDraftKind, "success" | "secondary" | "warning" | "subtle"> = {
  Cash: "success",
  BankTransfer: "secondary",
  Check: "warning",
  CarExchange: "subtle",
};

const STATUS_VARIANT: Record<PaymentStatus, "success" | "warning" | "destructive"> = {
  Pending: "warning",
  Completed: "success",
  Cancelled: "destructive",
};

export function PaymentMethodBadge({
  kind,
  className,
}: {
  kind: PaymentDraftKind;
  className?: string;
}) {
  return (
    <Badge variant={METHOD_VARIANTS[kind]} className={cn(className)}>
      {PAYMENT_METHOD_LABELS[kind]}
    </Badge>
  );
}

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) {
  return (
    <Badge variant={STATUS_VARIANT[status]} className={cn(className)}>
      {PAYMENT_STATUS_LABELS[status]}
    </Badge>
  );
}
