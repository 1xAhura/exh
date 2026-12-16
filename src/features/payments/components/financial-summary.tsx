/**
 * Prominent financial summary panel: contract price vs. payment coverage.
 * Shared by the contract form (drafts) and the contract detail (real records).
 */

import { formatRial } from "@/lib/formatters/money";
import { formatCount } from "@/lib/formatters/money";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants/labels";
import type { PaymentDraftKind } from "@/lib/constants/types";
import { computePaymentCoverage, type PaymentLike } from "@/features/payments/utils/payment-math";
import { cn } from "@/lib/utils";
import { InfoAlert } from "@/components/common/info-alert";

interface FinancialSummaryProps {
  price: number | null;
  payments: PaymentLike[];
  className?: string;
  compact?: boolean;
}

function Row({
  label,
  value,
  tone,
  strong,
}: {
  label: string;
  value: string;
  tone?: "muted" | "success" | "warning" | "destructive" | "primary";
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span
        className={cn(
          "text-sm",
          tone === "muted" ? "text-muted-foreground" : "text-foreground/80",
        )}
      >
        {label}
      </span>
      <span
        className={cn(
          "tabular text-sm",
          strong ? "font-bold" : "font-medium",
          tone === "success" && "text-success",
          tone === "warning" && "text-warning",
          tone === "destructive" && "text-destructive",
          tone === "primary" && "text-primary",
        )}
      >
        {value}
      </span>
    </div>
  );
}

export function FinancialSummary({
  price,
  payments,
  className,
  compact = false,
}: FinancialSummaryProps) {
  const coverage = computePaymentCoverage(payments, price);
  const methodEntries = (Object.entries(coverage.byMethod) as Array<
    [PaymentDraftKind, number]
  >).filter(([, amount]) => amount > 0);

  return (
    <div
      className={cn(
        "rounded-lg border bg-card shadow-xs",
        compact ? "p-3" : "p-4",
        className,
      )}
    >
      <h3 className={cn("font-semibold", compact ? "text-sm" : "text-base")}>
        جمع‌بندی مالی
      </h3>
      <div className="mt-2 divide-y divide-border/70">
        <Row
          label="مبلغ کل قرارداد"
          value={price != null ? formatRial(price) : "—"}
          strong
        />
        <Row
          label="مجموع پرداخت‌های ثبت‌شده"
          value={formatRial(coverage.registered)}
          tone={coverage.registered > 0 ? "primary" : "muted"}
          strong
        />
        <Row
          label={
            coverage.overpaid
              ? "مازاد پرداخت نسبت به مبلغ قرارداد"
              : "مانده تا تسویه کامل"
          }
          value={
            coverage.remaining == null
              ? "—"
              : formatRial(Math.abs(coverage.remaining))
          }
          tone={
            coverage.remaining == null
              ? "muted"
              : coverage.remaining === 0
                ? "success"
                : coverage.overpaid
                  ? "warning"
                  : "warning"
          }
          strong
        />
      </div>

      {!compact ? (
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
          <div className="rounded-md bg-muted/60 px-2.5 py-2">
            <span className="block text-muted-foreground">تکمیل‌شده</span>
            <span className="tabular mt-0.5 block font-semibold text-success">
              {formatRial(coverage.completed, { withUnit: false })}
            </span>
          </div>
          <div className="rounded-md bg-muted/60 px-2.5 py-2">
            <span className="block text-muted-foreground">در انتظار وصول</span>
            <span className="tabular mt-0.5 block font-semibold text-warning">
              {formatRial(coverage.pending, { withUnit: false })}
            </span>
          </div>
          <div className="rounded-md bg-muted/60 px-2.5 py-2">
            <span className="block text-muted-foreground">لغوشده</span>
            <span className="tabular mt-0.5 block font-semibold text-muted-foreground">
              {formatRial(coverage.cancelled, { withUnit: false })}
            </span>
          </div>
        </div>
      ) : null}

      {methodEntries.length > 0 && !compact ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {methodEntries.map(([kind, amount]) => (
            <span
              key={kind}
              className="inline-flex items-center gap-1 rounded-md border bg-accent/50 px-2 py-1 text-[11px]"
            >
              {PAYMENT_METHOD_LABELS[kind]}
              <span className="tabular font-semibold">
                {formatRial(amount, { withUnit: false })}
              </span>
            </span>
          ))}
        </div>
      ) : null}

      {coverage.overpaid ? (
        <InfoAlert tone="warning" className="mt-3">
          مجموع پرداخت‌های ثبت‌شده از مبلغ کل قرارداد بیشتر شده است؛ در صورت
          اشتباه بودن، رکوردها را بازبینی کنید.
        </InfoAlert>
      ) : null}
      {coverage.overflow ? (
        <InfoAlert tone="warning" className="mt-3">
          مجموع مبالغ از حد دقیق محاسبه فراتر رفته است؛ یک یا چند مبلغ اشتباه
          وارد شده است.
        </InfoAlert>
      ) : null}
      <span className="sr-only">
        تعداد پرداخت‌های ثبت‌شده: {formatCount(payments.length)}
      </span>
    </div>
  );
}
