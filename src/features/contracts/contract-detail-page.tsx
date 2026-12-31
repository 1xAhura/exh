import { ArrowRight, FileText, Info, PackageCheck, Plus, Printer, RefreshCw, Trash2, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { ContractStatusBadge, DOCUMENT_ITEM_LABELS, DOCUMENT_ITEM_ORDER, PaymentMethodBadge, PaymentStateBadge } from "@/components/common/domain-badges";
import { CarSummaryCard, PersonSummaryCard } from "@/components/common/summary-cards";
import { BackendDate, Identifier, MoneyText } from "@/components/common/value-text";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { Table, TBody, TableWrap, TD, TH, THead, TR } from "@/components/ui/table";
import { ErrorState } from "@/components/ui/states";
import { ContractDocument } from "./contract-document";
import { computeTotals } from "./contract-financials";
import { useCar } from "@/hooks/use-cars";
import { useContract, useContractProfit, useDeleteContract, useUpdateContractStatus, useUpdateDocuments } from "@/hooks/use-contracts";
import { usePerson } from "@/hooks/use-people";
import { useAddContractPayment, usePaymentFromList, usePayments } from "@/hooks/use-payments";
import { PaymentDraftDialog } from "@/features/payments/payment-draft-dialog";
import { toCreatePayment } from "@/features/payments/payment-draft";
import { formatTime, toPersianDigits } from "@/utils/format";
import { cn } from "@/utils/cn";
import { checkNumberOf } from "@/utils/payment-state";
import type { Documents, Payment, ProfitReport } from "@/types/domain";

/**
 * Contract detail: composed from get_contract + get_person(s) + get_car, the
 * exact read commands the backend provides. Connected payments are looked up
 * inside the loaded payments list (list_payments); unknown payment ids are
 * shown as ids only, never fabricated. New payments are registered through
 * add_contract_payment with this contract's id — the form is prefilled with
 * nothing to pick, the association is automatic. The profit breakdown is the
 * backend's get_contract_profit report — never recomputed here.
 */
export function ContractDetailPage() {
  const params = useParams();
  const contractId = params.id ? Number(params.id) : null;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const updateStatus = useUpdateContractStatus();
  const deleteContract = useDeleteContract(() => navigate("/contracts"));

  const { data: contract, isPending, error, refetch } = useContract(contractId);

  const { data: seller } = usePerson(contract?.seller_id ?? null);
  const { data: buyer } = usePerson(contract?.buyer_id ?? null);
  const { data: car } = useCar(contract?.car_id ?? null);

  const addPayment = useAddContractPayment();
  const { data: allPayments } = usePayments();
  const [draftOpen, setDraftOpen] = useState(false);
  const [docOpen, setDocOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  /** Connected payment records resolved from the loaded list (null while loading). */
  const connectedPayments = useMemo<Payment[] | null>(() => {
    if (!contract || !allPayments) return null;
    return contract.payments
      .map((id) => allPayments.find((payment) => payment.id === id))
      .filter((payment): payment is Payment => payment !== undefined);
  }, [contract, allPayments]);

  if (isPending) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size={24} />
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="rounded-xl border border-line bg-surface">
        <ErrorState message={error?.message ?? "قرارداد یافت نشد."} onRetry={() => refetch()} />
        <div className="flex justify-center pb-6">
          <Button variant="secondary" onClick={() => navigate("/contracts")}>
            <ArrowRight size={15} />
            بازگشت به فهرست قراردادها
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-ink-3">
            <button onClick={() => navigate("/contracts")} className="inline-flex items-center gap-1 transition-colors hover:text-ink">
              <ArrowRight size={13} />
              قراردادها
            </button>
            <span>/</span>
            <span>قرارداد <Identifier value={contract.id} /></span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <h1 className="text-lg font-bold text-ink">
              قرارداد — <Identifier value={contract.id} />
            </h1>
            <ContractStatusBadge status={contract.status} />
          </div>
          <p className="mt-1 text-[13px] text-ink-3">
            تاریخ قرارداد: <BackendDate iso={contract.date} />
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label="بازخوانی"
            title="بازخوانی اطلاعات"
            onClick={() => queryClient.invalidateQueries()}
          >
            <RefreshCw size={15} />
          </Button>
          <Button variant="secondary" onClick={() => setDocOpen(true)}>
            <FileText size={15} />
            متن قرارداد
          </Button>
          <Button
            variant={contract.status === "Paid" ? "secondary" : "primary"}
            loading={updateStatus.isPending}
            onClick={() =>
              updateStatus.mutate({
                id: contract.id,
                status: contract.status === "Paid" ? "Unpaid" : "Paid",
              })
            }
          >
            {contract.status === "Paid" ? "علامت‌گذاری به‌عنوان تسویه‌نشده" : "علامت‌گذاری به‌عنوان تسویه‌شده"}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="حذف قرارداد"
            title="حذف قرارداد"
            className="text-ink-3 hover:bg-danger-soft hover:text-danger"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 size={15} />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>فروشنده</CardTitle></CardHeader>
          <CardBody>
            {seller ? <PersonSummaryCard person={seller} /> : <Spinner size={18} className="mx-auto" />}
          </CardBody>
        </Card>
        <Card>
          <CardHeader><CardTitle>خریدار</CardTitle></CardHeader>
          <CardBody>
            {buyer ? <PersonSummaryCard person={buyer} /> : <Spinner size={18} className="mx-auto" />}
          </CardBody>
        </Card>
        <Card>
          <CardHeader><CardTitle>خودرو</CardTitle></CardHeader>
          <CardBody>
            {car ? <CarSummaryCard car={car} /> : <Spinner size={18} className="mx-auto" />}
          </CardBody>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>اطلاعات قرارداد</CardTitle></CardHeader>
          <CardBody className="space-y-2.5 text-[13px]">
            <InfoRow label="مبلغ کل قرارداد" value={<MoneyText amount={contract.price} className="font-semibold text-ink" />} />
            <InfoRow label="تاریخ قرارداد" value={<BackendDate iso={contract.date} />} />
            <InfoRow label="تاریخ تحویل" value={contract.delivery_date ? <BackendDate iso={contract.delivery_date} /> : "طبق توافق"} />
            <InfoRow label="ساعت تحویل" value={contract.delivery_time ? toPersianDigits(formatTime(contract.delivery_time)) : "—"} />
            <InfoRow label="جریمه انصراف" value={contract.withdrawal_penalty !== null ? <MoneyText amount={contract.withdrawal_penalty} /> : "تعیین نشده"} />
            <InfoRow label="مهلت مراجعه به دفترخانه" value={contract.document_transfer_deadline_days !== null ? `${toPersianDigits(contract.document_transfer_deadline_days)} روز` : "تعیین نشده"} />
          </CardBody>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>پرداخت‌های متصل به قرارداد</CardTitle>
            <Button size="sm" onClick={() => setDraftOpen(true)}>
              <Plus size={15} />
              ثبت پرداخت
            </Button>
          </CardHeader>
          <CardBody>
            <PaymentSection price={contract.price} paymentIds={contract.payments} resolved={connectedPayments} />
          </CardBody>
        </Card>
      </div>

      <HandoverCard documents={contract.documents} />

      <ProfitCard contractId={contract.id} />

      <PaymentDraftDialog
        open={draftOpen}
        onOpenChange={setDraftOpen}
        title="ثبت پرداخت قرارداد"
        submitLabel="ثبت پرداخت"
        onSubmit={(draft) =>
          addPayment.mutate(
            { contractId: contract.id, payment: toCreatePayment(draft) },
            { onSuccess: () => setDraftOpen(false) },
          )
        }
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="حذف قرارداد"
        message={
          <>
            قرارداد با شناسه <Identifier value={contract.id} /> از هسته برنامه حذف شود؟ این عملیات بازگشت‌پذیر نیست؛
            پرداخت‌های متصل به قرارداد حذف نمی‌شوند و از بخش «پرداخت‌ها» قابل پیگیری خواهند بود.
          </>
        }
        confirmLabel="حذف قرارداد"
        loading={deleteContract.isPending}
        onConfirm={() => {
          setDeleteOpen(false);
          if (contract) deleteContract.mutate(contract.id);
        }}
      />

      <Dialog open={docOpen} onOpenChange={setDocOpen}>
        <DialogContent
          title="متن قرارداد"
          description="این متن بر اساس اطلاعات ثبت‌شده قرارداد تولید می‌شود."
          size="lg"
          printable
          bodyClassName="max-h-[70vh]"
        >
          <ContractDocument contract={contract} seller={seller ?? null} buyer={buyer ?? null} car={car ?? null} />
          <div className="sticky bottom-0 -mx-5 -mb-4 flex items-center justify-between gap-3 border-t border-line bg-surface px-5 py-3">
            <p className="flex items-center gap-1.5 text-xs text-ink-3">
              <Info size={13} />
              چاپ از طریق قابلیت چاپ مرورگر/وب‌ویو انجام می‌شود.
            </p>
            <Button onClick={() => window.print()}>
              <Printer size={15} />
              چاپ
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line pb-2 last:border-b-0">
      <span className="shrink-0 text-ink-3">{label}</span>
      <span className="text-end text-ink">{value}</span>
    </div>
  );
}

/**
 * The seven handover items (backend Documents) with their delivery status.
 * Toggling an item sends the full Documents payload through update_documents
 * — the backend replaces the stored record — and the contract query is
 * refetched so what is shown is always the stored state.
 */
function HandoverCard({ documents }: { documents: Documents }) {
  const updateDocuments = useUpdateDocuments();
  const pending = updateDocuments.isPending;

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PackageCheck size={16} className="text-ink-3" />
          مدارک تحویلی
        </CardTitle>
      </CardHeader>
      <CardBody>
        <p className="mb-2.5 text-xs leading-5 text-ink-3">
          وضعیت مدارکی که فروشنده هنگام معامله به خریدار می‌سپارد؛ با تغییر هر گزینه، وضعیت جدید بلافاصله در هسته برنامه ذخیره می‌شود.
        </p>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {DOCUMENT_ITEM_ORDER.map((key) => (
            <label
              key={key}
              className={cn(
                "flex items-center gap-2 rounded-lg border px-3 py-2 text-[13px] font-medium transition-colors",
                documents[key]
                  ? "border-brand bg-brand-soft text-brand-on-soft"
                  : "border-line text-ink-2",
                pending ? "cursor-not-allowed opacity-70" : "cursor-pointer hover:border-ink-3/50",
              )}
            >
              <input
                type="checkbox"
                className="accent-brand"
                checked={documents[key]}
                disabled={pending}
                onChange={() => updateDocuments.mutate({ ...documents, [key]: !documents[key] })}
              />
              {DOCUMENT_ITEM_LABELS[key]}
            </label>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}

/**
 * Dealership profit for this contract, exactly as reported by
 * get_contract_profit — always shown. Fields the report does not carry
 * (no purchase price recorded on the car, no commission percent) render
 * as empty values, never as warnings or invented numbers.
 */
function ProfitCard({ contractId }: { contractId: number }) {
  const { data: profit, isPending, error, refetch } = useContractProfit(contractId);

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp size={16} className="text-ink-3" />
          سود نمایشگاه از این قرارداد
        </CardTitle>
      </CardHeader>
      <CardBody>
        {isPending && (
          <div className="flex justify-center py-5">
            <Spinner size={20} />
          </div>
        )}
        {error && <ErrorState message={error.message} onRetry={() => refetch()} />}
        {profit && <ProfitRows report={profit} />}
      </CardBody>
    </Card>
  );
}

function ProfitRows({ report }: { report: ProfitReport }) {
  const loss = (report.total_profit ?? 0) < 0;
  return (
    <div className="space-y-2.5 text-[13px]">
      <InfoRow label="مبلغ فروش" value={<MoneyText amount={report.selling_price} />} />
      <InfoRow
        label="قیمت خرید اولیه خودرو"
        value={report.purchase_price !== null ? <MoneyText amount={report.purchase_price} /> : ""}
      />
      <InfoRow
        label="تفاوت قیمت"
        value={
          report.price_difference !== null ? (
            <span className={report.price_difference < 0 ? "text-danger" : "text-ink"}>
              <MoneyText amount={report.price_difference} />
            </span>
          ) : (
            ""
          )
        }
      />
      <InfoRow
        label="کمیسیون"
        value={
          report.commission_amount !== null ? (
            <>
              <MoneyText amount={report.commission_amount} />
              {report.commission_percent !== null && (
                <span className="text-ink-3"> ({toPersianDigits(report.commission_percent)}%)</span>
              )}
            </>
          ) : (
            ""
          )
        }
      />
      <div className="flex items-baseline justify-between gap-3 rounded-lg bg-surface-2 px-3.5 py-2.5">
        <span className="font-medium text-ink">سود خالص نمایشگاه</span>
        {report.total_profit !== null && (
          <span className={`font-bold ${loss ? "text-danger" : "text-success"}`}>
            <MoneyText amount={report.total_profit} />
            {loss && <span className="ms-1 text-xs font-normal">زیان</span>}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Payments connected to the contract, with the money totals derived by the
 * shared contract-financials math (collected / pending / remaining). New
 * payments are added through add_contract_payment; once registered, the
 * contract query is refetched and these totals refresh immediately.
 */
function PaymentSection({
  price,
  paymentIds,
  resolved,
}: {
  price: number;
  paymentIds: number[];
  resolved: Payment[] | null;
}) {
  const totals = resolved ? computeTotals(price, resolved) : null;

  return (
    <div className="space-y-3">
      {totals && (
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="rounded-lg bg-surface-2 px-3.5 py-2.5">
            <p className="text-xs text-ink-3">مبلغ وصول‌شده</p>
            <p className="mt-1 text-sm font-bold text-success">
              <MoneyText amount={totals.collected} />
            </p>
          </div>
          <div className="rounded-lg bg-surface-2 px-3.5 py-2.5">
            <p className="text-xs text-ink-3">مبلغ در انتظار وصول</p>
            <p className="mt-1 text-sm font-bold text-info">
              <MoneyText amount={totals.pending} />
            </p>
          </div>
          <div className="rounded-lg bg-surface-2 px-3.5 py-2.5">
            <p className="text-xs text-ink-3">باقی‌مانده قرارداد</p>
            <p className={cn("mt-1 text-sm font-bold", totals.overpaid ? "text-danger" : "text-ink")}>
              <MoneyText amount={totals.remaining} />
              {totals.overpaid && <span className="ms-1 text-xs font-normal">مبلغ بیش از قرارداد</span>}
            </p>
          </div>
        </div>
      )}
      {paymentIds.length === 0 ? (
        <p className="rounded-lg bg-surface-2 px-3.5 py-3 text-[13px] leading-6 text-ink-3">
          برای این قرارداد هنوز پرداختی ثبت نشده است؛ با دکمه «ثبت پرداخت» اولین پرداخت را به همین قرارداد اضافه کنید.
        </p>
      ) : (
        <TableWrap>
          <Table>
            <THead>
              <TR>
                <TH>شناسه پرداخت</TH>
                <TH>روش</TH>
                <TH>مبلغ</TH>
                <TH>وضعیت</TH>
                <TH>تاریخ وصول</TH>
              </TR>
            </THead>
            <TBody>
              {paymentIds.map((id) => (
                <PaymentRow key={id} id={id} />
              ))}
            </TBody>
          </Table>
        </TableWrap>
      )}
    </div>
  );
}

function PaymentRow({ id }: { id: number }) {
  const payment = usePaymentFromList(id);
  if (!payment) {
    return (
      <TR>
        <TD><Identifier value={id} /></TD>
        <TD className="text-ink-3" colSpan={4}>
          جزئیات این پرداخت در فهرست پرداخت‌ها یافت نشد؛ شناسه آن از هسته برنامه دریافت شده است.
        </TD>
      </TR>
    );
  }
  return (
    <TR>
      <TD><Identifier value={payment.id} /></TD>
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
      <TD><MoneyText amount={payment.amount} /></TD>
      <TD><PaymentStateBadge payment={payment} /></TD>
      <TD><BackendDate iso={payment.paid_at} /></TD>
    </TR>
  );
}
