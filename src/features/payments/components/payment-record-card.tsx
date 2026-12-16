/**
 * One payment record row (draft in the form, or cached record in the detail
 * page) with method badge, amount, key details and actions.
 */

import * as React from "react";
import { motion } from "motion/react";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  PaymentMethodBadge,
  PaymentStatusBadge,
} from "./payment-badges";
import { formatRial } from "@/lib/formatters/money";
import { formatJalaliDate } from "@/lib/formatters/jalali";
import { cn } from "@/lib/utils";

export interface PaymentRecordCardProps {
  kind: Parameters<typeof PaymentMethodBadge>[0]["kind"];
  status: Parameters<typeof PaymentStatusBadge>[0]["status"];
  amount: number | null;
  paidAt?: string | null;
  details?: Array<{ label: string; value: string; mono?: boolean }>;
  onEdit?: () => void;
  onRemove?: () => void;
  className?: string;
  footer?: React.ReactNode;
}

export function PaymentRecordCard({
  kind,
  status,
  amount,
  paidAt,
  details = [],
  onEdit,
  onRemove,
  className,
  footer,
}: PaymentRecordCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={cn("rounded-md border bg-card/70 p-3", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <PaymentMethodBadge kind={kind} />
          <PaymentStatusBadge status={status} />
          {paidAt ? (
            <span className="text-xs text-muted-foreground">
              ثبت: {formatJalaliDate(paidAt)}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-1">
          <span className="tabular text-sm font-bold">
            {formatRial(amount ?? 0)}
          </span>
          {onEdit ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onEdit}
              aria-label="ویرایش پرداخت"
            >
              <Pencil className="size-3.5" aria-hidden />
            </Button>
          ) : null}
          {onRemove ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-destructive hover:text-destructive"
              onClick={onRemove}
              aria-label="حذف پرداخت"
            >
              <Trash2 className="size-3.5" aria-hidden />
            </Button>
          ) : null}
        </div>
      </div>
      {details.length > 0 ? (
        <>
          <Separator className="my-2.5" />
          <dl className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
            {details.map((detail) => (
              <div key={detail.label} className="flex items-center justify-between gap-2">
                <dt className="shrink-0 text-[11px] text-muted-foreground">
                  {detail.label}
                </dt>
                <dd
                  dir={detail.mono ? "ltr" : undefined}
                  className={cn(
                    "truncate text-xs font-medium",
                    detail.mono && "tabular",
                  )}
                >
                  {detail.value}
                </dd>
              </div>
            ))}
          </dl>
        </>
      ) : null}
      {footer ? <div className="mt-2">{footer}</div> : null}
    </motion.div>
  );
}
