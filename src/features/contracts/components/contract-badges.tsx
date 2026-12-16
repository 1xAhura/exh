/**
 * Contract badges (type + status) with Persian labels.
 */

import { Badge } from "@/components/ui/badge";
import { CONTRACT_STATUS_LABELS, CONTRACT_TYPE_LABELS } from "@/lib/constants/labels";
import type { ContractStatus, ContractType } from "@/services/tauri/types";
import { cn } from "@/lib/utils";

const STATUS_VARIANT: Record<ContractStatus, "success" | "warning"> = {
  Paid: "success",
  Unpaid: "warning",
};

const TYPE_VARIANT: Record<ContractType, "default" | "secondary"> = {
  Purchase: "default",
  Sale: "secondary",
};

export function ContractStatusBadge({
  status,
  className,
}: {
  status: ContractStatus;
  className?: string;
}) {
  return (
    <Badge variant={STATUS_VARIANT[status]} className={cn(className)}>
      {CONTRACT_STATUS_LABELS[status]}
    </Badge>
  );
}

export function ContractTypeBadge({
  type,
  className,
}: {
  type: ContractType;
  className?: string;
}) {
  return (
    <Badge variant={TYPE_VARIANT[type]} className={cn(className)}>
      {CONTRACT_TYPE_LABELS[type]}
    </Badge>
  );
}
