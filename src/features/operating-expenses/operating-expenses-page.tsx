import { Plus, Receipt, Trash2 } from "lucide-react";
import { useState } from "react";
import { BackendDate, Identifier, MoneyText } from "@/components/common/value-text";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { JalaliDatePicker } from "@/components/ui/date-picker";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/input";
import { RialInput } from "@/components/ui/rial-input";
import { PageHeader } from "@/components/ui/page-header";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Table, TableSkeleton, TBody, TableWrap, TD, TH, THead, TR } from "@/components/ui/table";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useCreateOperatingExpense, useDeleteOperatingExpense, useOperatingExpenses } from "@/hooks/use-operating-expenses";
import { formatRial, toPersianDigits } from "@/utils/format";
import { sumAmounts } from "@/utils/integer";
import { MAX_SAFE_RIAL } from "@/utils/integer";
import type { OperatingExpense } from "@/types/domain";

/**
 * Operating expenses directory — the dealership's ongoing costs, backed by
 * list_operating_expenses. New expenses are registered through
 * create_operating_expense; the backend deducts their total from the
 * contract profits in get_dealership_profit_summary.
 */
export function OperatingExpensesPage() {
  const { data, isPending, error, refetch } = useOperatingExpenses();
  const createExpense = useCreateOperatingExpense();
  const deleteExpense = useDeleteOperatingExpense();
  const [draftOpen, setDraftOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<OperatingExpense | null>(null);

  const total = data ? sumAmounts(data.map((e) => e.price)) : 0;

  return (
    <>
      <PageHeader
        title="هزینه‌های جاری"
        description="هزینه‌های جاری نمایشگاه ثبت و از سود کل کسر می‌شوند."
        actions={
          <Button onClick={() => setDraftOpen(true)}>
            <Plus size={16} />
            ثبت هزینه
          </Button>
        }
      />

      <Card className="mb-5 px-4 py-3.5 sm:w-72">
        <p className="text-xs text-ink-3">جمع هزینه‌های جاری</p>
        <p className="mt-1.5 text-sm font-bold text-warning">{formatRial(total)}</p>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Receipt size={16} className="text-ink-3" />
            هزینه‌های ثبت‌شده
            {data && <span className="text-xs font-normal text-ink-3">({toPersianDigits(data.length)} مورد)</span>}
          </div>
        </div>

        {isPending ? (
          <TableWrap className="px-2 pb-2">
            <Table>
              <THead>
                <TR>
                  <TH>شناسه</TH>
                  <TH>شرح</TH>
                  <TH>مبلغ</TH>
                  <TH>تاریخ</TH>
                  <TH align="end">عملیات</TH>
                </TR>
              </THead>
              <TableSkeleton rows={3} cols={5} />
            </Table>
          </TableWrap>
        ) : error ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : !data || data.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="هنوز هزینه‌ای ثبت نشده است"
            description="هزینه‌های جاری نمایشگاه مانند روغن موتور، کارگر یا اجاره را این‌جا ثبت کنید."
            action={<Button onClick={() => setDraftOpen(true)}><Plus size={16} />ثبت هزینه</Button>}
          />
        ) : (
          <TableWrap className="px-2 pb-2">
            <Table>
              <THead>
                <TR>
                  <TH>شناسه</TH>
                  <TH>شرح</TH>
                  <TH>مبلغ</TH>
                  <TH>تاریخ</TH>
                  <TH align="end">عملیات</TH>
                </TR>
              </THead>
              <TBody>
                {[...data]
                  .sort((a, b) => b.id - a.id)
                  .map((expense) => (
                    <TR key={expense.id}>
                      <TD className="text-ink-3"><Identifier value={expense.id} /></TD>
                      <TD className="max-w-[380px] truncate text-ink">{expense.description ?? "—"}</TD>
                      <TD><MoneyText amount={expense.price} className="font-medium text-ink" /></TD>
                      <TD><BackendDate iso={expense.date} /></TD>
                      <TD align="end">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="حذف هزینه"
                          title="حذف هزینه"
                          className="text-ink-3 hover:bg-danger-soft hover:text-danger"
                          onClick={() => setDeleteTarget(expense)}
                        >
                          <Trash2 size={15} />
                        </Button>
                      </TD>
                    </TR>
                  ))}
              </TBody>
            </Table>
          </TableWrap>
        )}
      </Card>

      <ExpenseDraftDialog
        open={draftOpen}
        onOpenChange={setDraftOpen}
        onSubmit={(draft) =>
          createExpense.mutate(draft, {
            onSuccess: () => setDraftOpen(false),
          })
        }
        submitting={createExpense.isPending}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        title="حذف هزینه"
        message={
          deleteTarget && (
            <>
              هزینه با شناسه <Identifier value={deleteTarget.id} /> به مبلغ {formatRial(deleteTarget.price)} حذف شود؟
              این عملیات بازگشت‌پذیر نیست و سود خالص نمایشگاه دوباره محاسبه می‌شود.
            </>
          )
        }
        confirmLabel="حذف هزینه"
        loading={deleteExpense.isPending}
        onConfirm={() => {
          if (deleteTarget) {
            deleteExpense.mutate(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </>
  );
}

/** Create dialog: amount (required), description and date are optional. */
function ExpenseDraftDialog({
  open,
  onOpenChange,
  onSubmit,
  submitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (draft: { date: string | null; description: string | null; price: number }) => void;
  submitting: boolean;
}) {
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function reset() {
    setPrice("");
    setDescription("");
    setDate(null);
    setErrors({});
  }

  function submit() {
    const nextErrors: Record<string, string> = {};
    const amount = Number(price);
    if (!/^\d+$/.test(price) || !Number.isSafeInteger(amount) || amount <= 0 || amount > MAX_SAFE_RIAL) {
      nextErrors.price = "مبلغ را به ریال و به‌صورت عدد صحیح وارد کنید";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit({
      date,
      description: description.trim() === "" ? null : description.trim(),
      price: amount,
    });
    reset();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) reset();
      }}
    >
      <DialogContent title="ثبت هزینه" description="مبلغ، شرح و تاریخ هزینه جاری نمایشگاه را ثبت کنید." size="sm">
        <div className="space-y-4">
          <Field label="مبلغ" required error={errors.price} hint={price ? formatRial(Number(price)) : "به ریال"}>
            <RialInput value={price} onChange={setPrice} invalid={!!errors.price} placeholder="۰" />
          </Field>
          <Field
            label="شرح (اختیاری)"
            hint="مثلاً خرید روغن موتور"
            // Same multi-line textarea as the person-address field (rows=3).
          >
            <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <Field label="تاریخ (اختیاری)">
            <JalaliDatePicker value={date} onChange={setDate} />
          </Field>
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              انصراف
            </Button>
            <Button onClick={submit} loading={submitting}>
              ثبت هزینه
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
