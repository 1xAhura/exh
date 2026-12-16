/**
 * Contract detail page — assembled from real commands
 * (get_contract + get_person ×2 + get_car + directory cache for payments).
 *
 * Actions: change settlement status (real update_contract_status) and update
 * payment statuses for payments known on this device
 * (real update_payment_status). Adding payments to an existing contract is
 * NOT possible in the current backend and the UI says so explicitly.
 */

import * as React from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  Banknote,
  CalendarDays,
  CircleAlert,
  ShieldAlert,
  ScrollText,
} from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { ErrorState } from "@/components/common/error-state";
import { LoadingBlock } from "@/components/common/loading-block";
import { InfoAlert } from "@/components/common/info-alert";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { PersonCard } from "@/features/people/components/person-card";
import { CarCard } from "@/features/vehicles/components/car-card";
import { ContractConditionsCard } from "@/features/contracts/components/contract-conditions-card";
import {
  ContractStatusBadge,
  ContractTypeBadge,
} from "@/features/contracts/components/contract-badges";
import { useContractDetail, parseContractIdParam } from "@/features/contracts/hooks/use-contracts";
import {
  useUpdateContractStatus,
  useUpdatePaymentStatus,
} from "@/features/contracts/hooks/use-contract-mutations";
import { FinancialSummary } from "@/features/payments/components/financial-summary";
import { PaymentRecordCard } from "@/features/payments/components/payment-record-card";
import { describePaymentMethod } from "@/features/payments/utils/payment-mapping";
import { CONTRACT_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/constants/labels";
import type { ContractStatus, PaymentStatus } from "@/services/tauri/types";
import { formatRial, formatCount } from "@/lib/formatters/money";
import { formatJalaliDate } from "@/lib/formatters/jalali";
import { formatTimePersian } from "@/lib/formatters/date";
import { toPersianDigits } from "@/lib/formatters/digits";

export function ContractDetailPage() {
  const params = useParams();
  const navigate = useNavigate();
  const id = parseContractIdParam(params.id);
  const detail = useContractDetail(id);

  if (id == null) {
    return (
      <div className="py-10">
        <ErrorState
          error={new Error("شناسهٔ قرارداد در نشانی صفحه نامعتبر است.")}
          onRetry={() => navigate("/contracts")}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`قرارداد شماره ${formatCount(id)}`}
        documentTitle={`قرارداد ${formatCount(id)} | سامانه مدیریت معاملات خودرو`}
        description="جزئیات کامل قرارداد بر اساس رکوردهای واقعی بک‌اند"
        actions={
          <Button variant="outline" onClick={() => navigate("/contracts")}>
            <ArrowRight className="size-4" aria-hidden />
            بازگشت به فهرست
          </Button>
        }
      />

      {detail.isPending ? (
        <div className="space-y-4 rounded-lg border bg-card p-5">
          <LoadingBlock rows={6} />
        </div>
      ) : null}

      {detail.isError ? (
        <ErrorState error={detail.error} onRetry={() => detail.refetch()} />
      ) : null}

      {detail.data ? <ContractDetailBody bundle={detail.data} /> : null}
    </div>
  );
}

function ContractDetailBody({
  bundle,
}: {
  bundle: NonNullable<ReturnType<typeof useContractDetail>["data"]>;
}) {
  const { contract, buyer, seller, car, payments, missingRefs } = bundle;
  const [statusDialogOpen, setStatusDialogOpen] = React.useState(false);
  const updateStatus = useUpdateContractStatus();
  const updatePaymentStatus = useUpdatePaymentStatus();

  const knownPayments = payments.filter(
    (ref): ref is { id: number; payment: NonNullable<typeof ref.payment> } =>
      ref.payment !== null,
  );
  const unknownPaymentIds = payments.filter((ref) => ref.payment === null).map((r) => r.id);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
      {/* ------------------------------- main column ------------------------------ */}
      <div className="min-w-0 space-y-6">
        {/* Header card */}
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <ContractTypeBadge type={contract.contract_type} />
              <ContractStatusBadge status={contract.status} />
              <span className="tabular rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
                مبلغ کل: {formatRial(contract.price)}
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <CalendarDays className="size-3.5" aria-hidden />
                {formatJalaliDate(contract.date, { long: true, withWeekday: true })}
              </span>
            </div>
            <Button
              variant={contract.status === "Unpaid" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusDialogOpen(true)}
              disabled={updateStatus.isPending}
            >
              <ShieldAlert className="size-4" aria-hidden />
              تغییر وضعیت تسویه
            </Button>
          </CardContent>
        </Card>

        {missingRefs.length > 0 ? (
          <InfoAlert tone="warning">
            برخی ارجاع‌های این قرارداد در بک‌اند یافت نشد (
            {missingRefs
              .map((ref) => `${ref.role === "car" ? "وسیله" : ref.role === "buyer" ? "خریدار" : "فروشنده"} #${ref.id}`)
              .join("، ")}
            ). رکوردهای مربوطه بدون نام نمایش داده می‌شوند.
          </InfoAlert>
        ) : null}

        {/* Parties */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>فروشنده</CardTitle>
            </CardHeader>
            <CardContent>
              <PersonCard person={seller} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>خریدار</CardTitle>
            </CardHeader>
            <CardContent>
              <PersonCard person={buyer} />
            </CardContent>
          </Card>
        </div>

        {/* Vehicle */}
        <Card>
          <CardHeader>
            <CardTitle>وسیله نقلیه</CardTitle>
          </CardHeader>
          <CardContent>
            <CarCard car={car} />
          </CardContent>
        </Card>

        {/* Payments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Banknote className="size-4 text-primary" aria-hidden />
              پرداخت‌های قرارداد
            </CardTitle>
            <span className="text-xs text-muted-foreground">
              {formatCount(payments.length)} رکورد
            </span>
          </CardHeader>
          <CardContent className="space-y-3">
            {payments.length === 0 ? (
              <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                هیچ پرداختی به این قرارداد متصل نیست.
              </p>
            ) : null}

            {knownPayments.map((ref) => {
              const payment = ref.payment;
              const description = describePaymentMethod(payment.method);
              return (
                <PaymentRecordCard
                  key={ref.id}
                  kind={description.kind}
                  status={payment.status}
                  amount={payment.amount}
                  paidAt={payment.paid_at}
                  details={[
                    ...description.details,
                    { label: "شناسه پرداخت", value: toPersianDigits(ref.id), mono: true },
                  ]}
                  footer={
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-muted-foreground">
                        تغییر وضعیت:
                      </span>
                      <Select
                        value={payment.status}
                        onValueChange={(value) =>
                          updatePaymentStatus.mutate({
                            id: ref.id,
                            status: value as PaymentStatus,
                          })
                        }
                      >
                        <SelectTrigger className="h-8 w-40 text-xs" aria-label={`وضعیت پرداخت ${ref.id}`}>
                          {PAYMENT_STATUS_LABELS[payment.status]}
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Pending">در انتظار وصول</SelectItem>
                          <SelectItem value="Completed">تکمیل‌شده</SelectItem>
                          <SelectItem value="Cancelled">لغوشده</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  }
                />
              );
            })}

            {unknownPaymentIds.length > 0 ? (
              <div className="flex items-start gap-2 rounded-md border border-dashed border-warning/50 bg-warning/10 p-3 text-xs leading-relaxed">
                <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden />
                <span>
                  شناسه‌های پرداخت {unknownPaymentIds.map(toPersianDigits).join("، ")} به این
                  قرارداد متصل‌اند اما جزئیات آن‌ها در این دستگاه ثبت نشده است و
                  بک‌اند دستور خواندن پرداخت ندارد.
                </span>
              </div>
            ) : null}

            <InfoAlert>
              در نسخهٔ فعلی بک‌اند، افزودن پرداخت جدید به قراردادِ ثبت‌شده
              پشتیبانی نمی‌شود؛ پرداخت‌ها فقط هنگام ایجاد قرارداد به آن متصل
              می‌شوند.
            </InfoAlert>
          </CardContent>
        </Card>

        {/* Conditions reference */}
        <ContractConditionsCard />
      </div>

      {/* ------------------------------- side column ------------------------------ */}
      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <FinancialSummary
          price={contract.price}
          payments={knownPayments.map((ref) => ({
            amount: ref.payment.amount,
            status: ref.payment.status,
            kind: describePaymentMethod(ref.payment.method).kind,
          }))}
        />

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ScrollText className="size-4 text-primary" aria-hidden />
              اطلاعات تکمیلی
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-2.5 text-sm">
              <MetaRow label="نوع قرارداد">
                <ContractTypeBadge type={contract.contract_type} />
              </MetaRow>
              <MetaRow label="تاریخ قرارداد">
                {formatJalaliDate(contract.date)}
              </MetaRow>
              <MetaRow label="تحویل خودرو">
                {contract.delivery_date
                  ? `${formatJalaliDate(contract.delivery_date)}${
                      contract.delivery_time
                        ? ` — ${formatTimePersian(contract.delivery_time)}`
                        : ""
                    }`
                  : "—"}
              </MetaRow>
              <MetaRow label="جریمه انصراف">
                {contract.withdrawal_penalty != null
                  ? formatRial(contract.withdrawal_penalty)
                  : "—"}
              </MetaRow>
              <MetaRow label="مهلت انتقال سند">
                {contract.document_transfer_deadline_days != null
                  ? `${toPersianDigits(contract.document_transfer_deadline_days)} روز`
                  : "—"}
              </MetaRow>
              <MetaRow label="شناسه‌های مرتبط">
                <span className="tabular text-xs text-muted-foreground" dir="ltr">
                  seller {toPersianDigits(contract.seller_id)} · buyer{" "}
                  {toPersianDigits(contract.buyer_id)} · car {toPersianDigits(contract.car_id)}
                </span>
              </MetaRow>
            </dl>
          </CardContent>
        </Card>
      </aside>

      <ConfirmDialog
        open={statusDialogOpen}
        onOpenChange={setStatusDialogOpen}
        title={
          contract.status === "Unpaid"
            ? "علامت‌گذاری به‌عنوان تسویه‌شده؟"
            : "بازگردانی به تسویه‌نشده؟"
        }
        description={
          contract.status === "Unpaid"
            ? "با تأیید، وضعیت قرارداد در بک‌اند به «تسویه‌شده» تغییر می‌کند."
            : "با تأیید، وضعیت قرارداد در بک‌اند به «تسویه‌نشده» تغییر می‌کند."
        }
        confirmLabel={CONTRACT_STATUS_LABELS[
          contract.status === "Unpaid" ? "Paid" : "Unpaid"
        ] as string}
        onConfirm={() => {
          const next: ContractStatus = contract.status === "Unpaid" ? "Paid" : "Unpaid";
          updateStatus.mutate({ id: contract.id, status: next });
        }}
      />
    </div>
  );
}

function MetaRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-2.5">
      <dt className="shrink-0 text-xs text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-end">{children}</dd>
    </div>
  );
}
