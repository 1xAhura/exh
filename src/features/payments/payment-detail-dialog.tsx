import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PaymentMethodBadge, PaymentStatusBadge, BANK_TRANSFER_TYPE_LABELS } from "@/components/common/domain-badges";
import { BackendDate, Identifier, MoneyText } from "@/components/common/value-text";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { ErrorState } from "@/components/ui/states";
import { usePaymentDetail } from "@/hooks/use-payments";
import { paymentStatusOf } from "@/utils/payment-state";
import type { Payment } from "@/types/domain";

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line pb-2 last:border-b-0">
      <span className="shrink-0 text-[13px] text-ink-3">{label}</span>
      <span className="min-w-0 text-end text-[13px] text-ink">{children}</span>
    </div>
  );
}

/** Human-readable payload of the payment method (from the loaded Payment). */
function MethodPayload({ payment }: { payment: Payment }) {
  if ("BankTransfer" in payment.method) {
    const transfer = payment.method.BankTransfer;
    if ("IbanToIban" in transfer) {
      const t = transfer.IbanToIban;
      return (
        <div className="space-y-2">
          <DetailRow label="نوع انتقال">{BANK_TRANSFER_TYPE_LABELS.IbanToIban}</DetailRow>
          <DetailRow label="نام صاحب حساب مبدأ">{t.source_account_holder_name ?? "—"}</DetailRow>
          <DetailRow label="شبا مبدأ">
            <span className="dir-ltr"><Identifier value={t.source_iban} /></span>
          </DetailRow>
          <DetailRow label="نام صاحب حساب مقصد">{t.destination_account_holder_name ?? "—"}</DetailRow>
          <DetailRow label="شبا مقصد">
            <span className="dir-ltr"><Identifier value={t.destination_iban} /></span>
          </DetailRow>
          <DetailRow label="تاریخ انتقال">{<BackendDate iso={t.date} />}</DetailRow>
        </div>
      );
    }
    const t = transfer.CardToCard;
    return (
      <div className="space-y-2">
        <DetailRow label="نوع انتقال">{BANK_TRANSFER_TYPE_LABELS.CardToCard}</DetailRow>
        <DetailRow label="نام صاحب کارت مبدأ">{t.source_account_holder_name ?? "—"}</DetailRow>
        <DetailRow label="شماره کارت مبدأ">
          <span className="dir-ltr"><Identifier value={t.source_card_number} /></span>
        </DetailRow>
        <DetailRow label="نام صاحب کارت مقصد">{t.destination_account_holder_name ?? "—"}</DetailRow>
        <DetailRow label="شماره کارت مقصد">
          <span className="dir-ltr"><Identifier value={t.destination_card_number} /></span>
        </DetailRow>
        <DetailRow label="تاریخ انتقال">{<BackendDate iso={t.date} />}</DetailRow>
      </div>
    );
  }
  if ("Check" in payment.method) {
    const c = payment.method.Check;
    return (
      <div className="space-y-2">
        <DetailRow label="در وجه">{c.payable_to}</DetailRow>
        <DetailRow label="کد ملی متعهد">
          <span className="dir-ltr"><Identifier value={c.national_id} /></span>
        </DetailRow>
        {c.check_number !== null && (
          <DetailRow label="شماره چک">
            <span className="dir-ltr"><Identifier value={c.check_number} /></span>
          </DetailRow>
        )}
        <DetailRow label="تاریخ سررسید">{<BackendDate iso={c.due_date} />}</DetailRow>
        <DetailRow label="وضعیت چک">{<PaymentStatusBadge status={c.status} />}</DetailRow>
      </div>
    );
  }
  const carId = payment.method.CarExchange.car_id;
  return (
    <p className="text-[13px] leading-6 text-ink-3">
      معاوضه با خودروی ثبت‌شده با شناسه <Identifier value={carId} /> — مشخصات خودرو در بخش «خودروها» قابل مشاهده است.
    </p>
  );
}

/**
 * Payment details (get_payment_detail): the method payload comes from the
 * loaded Payment; the owning-contract summary arrives fresh from the backend.
 * The status badge is shown for checks only — other methods have no status.
 */
export function PaymentDetailDialog({
  payment,
  onOpenChange,
}: {
  payment: Payment | null;
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();
  const { data: detail, isPending, error, refetch } = usePaymentDetail(payment?.id ?? null);
  const checkStatus = payment ? paymentStatusOf(payment) : null;

  return (
    <Dialog open={payment !== null} onOpenChange={onOpenChange}>
      <DialogContent
        title={payment ? `جزئیات پرداخت با شناسه ${payment.id}` : "جزئیات پرداخت"}
        description={payment ? "شناسه پرداخت در هسته برنامه" : undefined}
        size="sm"
        footer={
          detail?.contract_summary ? (
            <Button variant="secondary" size="sm" className="w-full" onClick={() => {
              onOpenChange(false);
              navigate(`/contracts/${detail.contract_summary?.id}`);
            }}>
              مشاهده قرارداد متصل
              <ArrowLeft size={14} />
            </Button>
          ) : undefined
        }
      >
        {payment && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-brand-soft-line bg-brand-soft px-3.5 py-3">
              <div>
                <p className="text-xs text-brand-on-soft">مبلغ پرداخت</p>
                <p className="mt-1 text-sm font-bold text-brand-on-soft"><MoneyText amount={payment.amount} /></p>
              </div>
              <div className="flex items-center gap-1.5">
                <PaymentMethodBadge method={payment.method} />
                {checkStatus !== null && <PaymentStatusBadge status={checkStatus} />}
              </div>
            </div>

            <div className="space-y-2">
              <DetailRow label="تاریخ وصول">{payment.paid_at ? <BackendDate iso={payment.paid_at} /> : "وصول نشده"}</DetailRow>
              <DetailRow label="اتصال به قرارداد">
                {detail === undefined ? (
                  <span className="inline-flex items-center gap-1.5 text-ink-3"><Spinner size={12} /> در حال بررسی…</span>
                ) : detail.contract_summary ? (
                  <span>
                    قرارداد <Identifier value={detail.contract_summary.id} /> — {detail.contract_summary.vehicle_type ?? "خودرو"}
                  </span>
                ) : detail ? (
                  "به هیچ قراردادی متصل نیست"
                ) : (
                  <span className="text-ink-3">—</span>
                )}
              </DetailRow>
            </div>

            <div className="rounded-xl border border-line bg-surface p-3.5">
              <p className="mb-2.5 text-sm font-semibold text-ink">جزئیات روش پرداخت</p>
              {error ? (
                <ErrorState message={error.message} onRetry={() => refetch()} />
              ) : (
                <MethodPayload payment={payment} />
              )}
            </div>
          </div>
        )}
        {!payment && isPending && (
          <div className="flex justify-center py-8">
            <Spinner size={22} />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
