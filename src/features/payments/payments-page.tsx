import { Eye, Plus, Trash2, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { PaymentMethodBadge, PaymentStatusBadge } from "@/components/common/domain-badges";
import { BackendDate, Identifier, MoneyText } from "@/components/common/value-text";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Segmented } from "@/components/ui/segmented";
import { Table, TableSkeleton, TBody, TableWrap, TD, TH, THead, TR } from "@/components/ui/table";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { PaymentDetailDialog } from "./payment-detail-dialog";
import { PaymentDraftDialog } from "./payment-draft-dialog";
import { toCreatePayment } from "./payment-draft";
import {
  useCreatePayment,
  useDeletePayment,
  usePayments,
  useUpdateCheckStatus,
} from "@/hooks/use-payments";
import { paymentStatusOf, paymentState, checkNumberOf } from "@/utils/payment-state";
import { formatRial, toPersianDigits } from "@/utils/format";
import { sumAmounts } from "@/utils/integer";
import type { Payment, StagedMethodTag } from "@/types/domain";

type MethodFilter = "all" | StagedMethodTag;

const METHOD_FILTER_LABELS: Record<MethodFilter, string> = {
  all: "همه",
  BankTransfer: "نقدی",
  Check: "چک",
  CarExchange: "معاوضه",
};

/**
 * Payments directory — backed by list_payments. Create through the draft
 * dialog, settle/cancel checks through update_check_status, inspect through
 * get_payment_detail and remove through delete_payment (the backend also
 * detaches a deleted payment from its contract). Status and check actions
 * apply to checks only; other methods are collected once a paid_at date
 * is recorded.
 */
export function PaymentsPage() {
  const { data, isPending, error, refetch } = usePayments();
  const updateStatus = useUpdateCheckStatus();
  const createPayment = useCreatePayment();
  const deletePayment = useDeletePayment();
  const [draftOpen, setDraftOpen] = useState(false);
  const [detailPayment, setDetailPayment] = useState<Payment | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Payment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Payment | null>(null);
  const [filter, setFilter] = useState<MethodFilter>("all");

  const filtered = useMemo(() => {
    if (!data) return [];
    return [...data]
      .sort((a, b) => b.id - a.id)
      .filter((p) => {
        if (filter === "all") return true;
        if ("BankTransfer" in p.method) return filter === "BankTransfer";
        if ("Check" in p.method) return filter === "Check";
        return filter === "CarExchange";
      });
  }, [data, filter]);

  const totals = useMemo(() => {
    if (!data) return { count: 0, collected: 0, pending: 0 };
    const collected = sumAmounts(data.filter((p) => paymentState(p) === "collected").map((p) => p.amount));
    const pending = sumAmounts(data.filter((p) => paymentState(p) === "pending").map((p) => p.amount));
    return { count: data.length, collected, pending };
  }, [data]);

  return (
    <>
      <PageHeader
        title="پرداخت‌ها"
        description="فهرست کامل پرداخت‌ها؛ نقدی، چک و معاوضه، با پیگیری وضعیت چک‌ها."
        actions={
          <Button onClick={() => setDraftOpen(true)}>
            <Plus size={16} />
            ثبت پرداخت
          </Button>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <Card className="px-4 py-3.5">
          <p className="text-xs text-ink-3">تعداد پرداخت‌ها</p>
          <p className="mt-1.5 text-lg font-bold text-ink">{data ? toPersianDigits(totals.count) : "—"}</p>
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
            پرداخت‌ها
            {data && <span className="text-xs font-normal text-ink-3">({toPersianDigits(data.length)} مورد)</span>}
          </div>
          <Segmented<MethodFilter>
            size="sm"
            ariaLabel="فیلتر روش پرداخت"
            items={(["all", "BankTransfer", "Check", "CarExchange"] as MethodFilter[]).map((value) => ({
              value,
              label: METHOD_FILTER_LABELS[value],
            }))}
            value={filter}
            onChange={setFilter}
          />
        </div>

        {isPending ? (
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
              <TableSkeleton rows={4} cols={6} />
            </Table>
          </TableWrap>
        ) : error ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : !data || data.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="هنوز پرداختی ثبت نشده است"
            description="پرداخت‌ها را می‌توانید مستقیم ثبت کنید یا هنگام ثبت قرارداد به آن‌ها افزود."
            action={<Button onClick={() => setDraftOpen(true)}><Plus size={16} />ثبت پرداخت</Button>}
          />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Wallet} title="پرداختی با این روش ثبت نشده است" description="فیلتر روش پرداخت را تغییر دهید." />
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
                {filtered.map((payment) => {
                  const checkStatus = paymentStatusOf(payment);
                  return (
                    <TR key={payment.id} onClick={() => setDetailPayment(payment)} title="مشاهده جزئیات پرداخت">
                      <TD className="text-ink-3">
                        <Identifier value={payment.id} />
                      </TD>
                      <TD>
                        <MoneyText amount={payment.amount} className="font-medium text-ink" />
                      </TD>
                      <TD>
                        <div className="space-y-0.5">
                          <PaymentMethodBadge method={payment.method} />
                          {checkNumberOf(payment.method) !== null && (
                            <p className="text-xs text-ink-3">
                              شماره چک: <span className="dir-ltr">{checkNumberOf(payment.method)}</span>
                            </p>
                          )}
                        </div>
                      </TD>
                      <TD>{checkStatus !== null ? <PaymentStatusBadge status={checkStatus} /> : <span className="text-ink-3">—</span>}</TD>
                      <TD><BackendDate iso={payment.paid_at} /></TD>
                      <TD align="end">
                        <div className="flex items-center justify-end gap-1">
                          {checkStatus !== null && (
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={checkStatus === "Completed" || updateStatus.isPending}
                              onClick={(e) => {
                                e.stopPropagation();
                                updateStatus.mutate({ id: payment.id, status: "Completed" });
                              }}
                            >
                              وصول شد
                            </Button>
                          )}
                          {checkStatus !== null && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-danger hover:bg-danger-soft"
                              disabled={checkStatus === "Cancelled" || updateStatus.isPending}
                              onClick={(e) => {
                                e.stopPropagation();
                                setCancelTarget(payment);
                              }}
                            >
                              لغو
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="جزئیات پرداخت"
                            title="جزئیات پرداخت"
                            className="text-ink-3 hover:bg-surface-2 hover:text-ink"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDetailPayment(payment);
                            }}
                          >
                            <Eye size={15} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="حذف پرداخت"
                            title="حذف پرداخت"
                            className="text-ink-3 hover:bg-danger-soft hover:text-danger"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteTarget(payment);
                            }}
                          >
                            <Trash2 size={15} />
                          </Button>
                        </div>
                      </TD>
                    </TR>
                  );
                })}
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
        onSubmit={(draft) =>
          createPayment.mutate(toCreatePayment(draft), {
            onSuccess: () => setDraftOpen(false),
          })
        }
      />

      <PaymentDetailDialog
        payment={detailPayment}
        onOpenChange={(open) => {
          if (!open) setDetailPayment(null);
        }}
      />

      <ConfirmDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => { if (!open) setCancelTarget(null); }}
        title="لغو چک"
        message={
          cancelTarget && (
            <>
              چک با شناسه <Identifier value={cancelTarget.id} /> به مبلغ {formatRial(cancelTarget.amount)} لغو
              شود؟ مبلغ آن از جمع پرداخت‌ها خارج می‌شود.
            </>
          )
        }
        confirmLabel="لغو چک"
        loading={updateStatus.isPending}
        onConfirm={() => {
          if (cancelTarget) {
            updateStatus.mutate({ id: cancelTarget.id, status: "Cancelled" });
            setCancelTarget(null);
          }
        }}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        title="حذف پرداخت"
        message={
          deleteTarget && (
            <>
              پرداخت با شناسه <Identifier value={deleteTarget.id} /> به مبلغ {formatRial(deleteTarget.amount)} حذف شود؟
              این عملیات بازگشت‌پذیر نیست؛ اگر این پرداخت به قراردادی متصل باشد، از آن قرارداد نیز جدا می‌شود.
            </>
          )
        }
        confirmLabel="حذف پرداخت"
        loading={deletePayment.isPending}
        onConfirm={() => {
          if (deleteTarget) {
            deletePayment.mutate(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </>
  );
}
