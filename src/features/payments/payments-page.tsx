import { Info, Plus, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { PaymentMethodBadge, PaymentStatusBadge } from "@/components/common/domain-badges";
import { BackendDate, Identifier, MoneyText } from "@/components/common/value-text";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Segmented } from "@/components/ui/segmented";
import { Table, TBody, TableWrap, TD, TH, THead, TR } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/states";
import { PaymentDraftDialog } from "./payment-draft-dialog";
import { toCreatePayment } from "./payment-draft";
import { useCreatePayment, useKnownPayments, useUpdatePaymentStatus } from "@/hooks/use-payments";
import { formatRial, toPersianDigits } from "@/utils/format";
import { sumAmounts } from "@/utils/integer";
import { toastInfo } from "@/stores/toast-store";
import type { Payment, PaymentStatus } from "@/types/domain";

type StatusFilter = "all" | PaymentStatus;

/**
 * Payments section.
 *
 * The backend has no list/get command for payments, so this screen shows the
 * payment records created during this session (which the backend holds in
 * memory) and changes their status via update_payment_status.
 */
export function PaymentsPage() {
  const payments = useKnownPayments();
  const updateStatus = useUpdatePaymentStatus();
  const createPayment = useCreatePayment();
  const [draftOpen, setDraftOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Payment | null>(null);
  const [filter, setFilter] = useState<StatusFilter>("all");

  const filtered = useMemo(
    () => (filter === "all" ? payments : payments.filter((p) => p.status === filter)),
    [payments, filter],
  );

  const totals = useMemo(() => {
    const active = payments.filter((p) => p.status !== "Cancelled");
    const collected = sumAmounts(payments.filter((p) => p.status === "Completed").map((p) => p.amount));
    const pending = sumAmounts(payments.filter((p) => p.status === "Pending").map((p) => p.amount));
    return { count: active.length, collected, pending };
  }, [payments]);

  function notifyScope() {
    toastInfo(
      "فهرست کامل پرداخت‌ها در دسترس نیست",
      "نسخه فعلی هسته برنامه فهرست کامل پرداخت‌ها را ارائه نمی‌کند؛ پرداخت‌هایی که در این نشست ثبت شده‌اند نمایش داده می‌شوند.",
    );
  }

  return (
    <>
      <PageHeader
        title="پرداخت‌ها"
        description="ثبت پرداخت‌های نقدی، انتقال بانکی، چک و معاوضه، و پیگیری وضعیت آن‌ها."
        actions={
          <Button onClick={() => setDraftOpen(true)}>
            <Plus size={16} />
            ثبت پرداخت
          </Button>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <Card className="px-4 py-3.5">
          <p className="text-xs text-ink-3">پرداخت‌های فعال این نشست</p>
          <p className="mt-1.5 text-lg font-bold text-ink">{toPersianDigits(totals.count)}</p>
        </Card>
        <Card className="px-4 py-3.5">
          <p className="text-xs text-ink-3">مبلغ وصول‌شده</p>
          <p className="mt-1.5 text-sm font-bold text-success">{formatRial(totals.collected)}</p>
        </Card>
        <Card className="px-4 py-3.5">
          <p className="text-xs text-ink-3">مبلغ در انتظار وصول</p>
          <p className="mt-1.5 text-sm font-bold text-info">{formatRial(totals.pending)}</p>
        </Card>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Wallet size={16} className="text-ink-3" />
            پرداخت‌های این نشست
            <span className="text-xs font-normal text-ink-3">({toPersianDigits(filtered.length)} مورد)</span>
          </div>
          <div className="flex items-center gap-2">
            <Segmented<StatusFilter>
              size="sm"
              ariaLabel="فیلتر وضعیت"
              items={[
                { value: "all", label: "همه" },
                { value: "Pending", label: "در انتظار" },
                { value: "Completed", label: "وصول‌شده" },
                { value: "Cancelled", label: "لغو‌شده" },
              ]}
              value={filter}
              onChange={setFilter}
            />
            <button
              onClick={notifyScope}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink-2"
            >
              <Info size={13} />
              محدوده فهرست
            </button>
          </div>
        </div>

        {payments.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="هنوز پرداختی ثبت نشده است"
            description="پرداخت‌ها را می‌توانید مستقیم ثبت کنید یا هنگام ثبت قرارداد به آن‌ها افزود."
            action={<Button onClick={() => setDraftOpen(true)}><Plus size={16} />ثبت پرداخت</Button>}
          />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Wallet} title="پرداختی با این وضعیت نیست" description="فیلتر وضعیت را تغییر دهید." />
        ) : (
          <TableWrap className="px-2 pb-2">
            <Table>
              <THead>
                <TR>
                  <TH>شناسه</TH>
                  <TH>مبلغ</TH>
                  <TH>روش</TH>
                  <TH>وضعیت</TH>
                  <TH>تاریخ وصول</TH>
                  <TH align="end">عملیات</TH>
                </TR>
              </THead>
              <TBody>
                {filtered.map((payment) => (
                  <TR key={payment.id}>
                    <TD className="text-ink-3">
                      <Identifier value={payment.id} />
                    </TD>
                    <TD>
                      <MoneyText amount={payment.amount} className="font-medium text-ink" />
                    </TD>
                    <TD><PaymentMethodBadge method={payment.method} /></TD>
                    <TD><PaymentStatusBadge status={payment.status} /></TD>
                    <TD><BackendDate iso={payment.paid_at} /></TD>
                    <TD align="end">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={payment.status === "Completed" || updateStatus.isPending}
                          onClick={() => updateStatus.mutate({ id: payment.id, status: "Completed" })}
                        >
                          وصول شد
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-danger hover:bg-danger-soft"
                          disabled={payment.status === "Cancelled" || updateStatus.isPending}
                          onClick={() => setCancelTarget(payment)}
                        >
                          لغو
                        </Button>
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </TableWrap>
        )}
      </Card>

      <PaymentDraftDialog
        open={draftOpen}
        onOpenChange={setDraftOpen}
        title="ثبت پرداخت"
        submitLabel="ثبت پرداخت"
        onSubmit={(draft) => createPayment.mutate(toCreatePayment(draft))}
      />

      <ConfirmDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => { if (!open) setCancelTarget(null); }}
        title="لغو پرداخت"
        message={
          cancelTarget && (
            <>
              پرداخت با شناسه <Identifier value={cancelTarget.id} /> به مبلغ {formatRial(cancelTarget.amount)} لغو
              شود؟ مبلغ آن از جمع پرداخت‌ها خارج می‌شود.
            </>
          )
        }
        confirmLabel="لغو پرداخت"
        loading={updateStatus.isPending}
        onConfirm={() => {
          if (cancelTarget) {
            updateStatus.mutate({ id: cancelTarget.id, status: "Cancelled" });
            setCancelTarget(null);
          }
        }}
      />
    </>
  );
}
