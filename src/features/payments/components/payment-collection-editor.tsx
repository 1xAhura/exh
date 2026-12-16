/**
 * The dynamic payment collection editor used inside the contract form.
 *
 * Renders an arbitrary list of mixed payment drafts (cash/transfer/check/
 * exchange, repeated freely, any order) with add/edit/remove actions and a
 * live financial summary line. Nothing here touches the backend — drafts are
 * converted to `create_payment` calls when the contract is saved.
 */

import * as React from "react";
import { AnimatePresence } from "motion/react";
import { Plus, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/empty-state";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { PaymentDialog } from "./payment-dialog";
import { PaymentRecordCard } from "./payment-record-card";
import { FinancialSummary } from "./financial-summary";
import type { PaymentDraft } from "../types/payment.types";
import { describePaymentMethod } from "../utils/payment-mapping";

export interface PaymentCollectionEditorProps {
  value: PaymentDraft[];
  onChange: (value: PaymentDraft[]) => void;
  price: number | null;
  /** Optional callback when a payment is created/updated/removed. */
  onCountChange?: (count: number) => void;
}

export function PaymentCollectionEditor({
  value,
  onChange,
  price,
  onCountChange,
}: PaymentCollectionEditorProps) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingIndex, setEditingIndex] = React.useState<number | null>(null);
  const [removingIndex, setRemovingIndex] = React.useState<number | null>(null);

  React.useEffect(() => {
    onCountChange?.(value.length);
  }, [value.length, onCountChange]);

  const openForAdd = () => {
    setEditingIndex(null);
    setDialogOpen(true);
  };

  const openForEdit = (index: number) => {
    setEditingIndex(index);
    setDialogOpen(true);
  };

  const handleSubmit = (draft: PaymentDraft) => {
    if (editingIndex != null) {
      const next = [...value];
      next[editingIndex] = draft;
      onChange(next);
    } else {
      onChange([...value, draft]);
    }
  };

  const handleRemove = () => {
    if (removingIndex == null) return;
    const next = value.filter((_, index) => index !== removingIndex);
    onChange(next);
    setRemovingIndex(null);
  };

  const editingDraft = editingIndex != null ? (value[editingIndex] ?? null) : null;

  return (
    <div className="space-y-3">
      {value.length === 0 ? (
        <EmptyState
          icon={<Wallet />}
          title="هنوز پرداختی ثبت نشده است"
          description="قرارداد می‌تواند بدون پرداخت ثبت شود؛ ترکیبی از نقدی، انتقال بانکی، چک و تبدیل خودرو را آزادانه اضافه کنید."
          action={
            <Button type="button" variant="outline" onClick={openForAdd}>
              <Plus className="size-4" aria-hidden />
              افزودن پرداخت
            </Button>
          }
          className="py-8"
        />
      ) : (
        <div className="space-y-2">
          <AnimatePresence initial={false}>
            {value.map((draft, index) => {
              const description = describePaymentMethod(
                draft.kind === "Cash"
                  ? "Cash"
                  : draft.kind === "BankTransfer"
                    ? {
                        BankTransfer: {
                          id: 0,
                          source_iban: draft.transfer.sourceIban,
                          source_account_holder_name: draft.transfer.sourceHolder,
                          destination_iban: draft.transfer.destinationIban,
                          destination_account_holder_name: draft.transfer.destinationHolder,
                          amount: draft.amount ?? 0,
                          date: draft.transfer.transferDate ?? "",
                        },
                      }
                    : draft.kind === "Check"
                      ? {
                          Check: {
                            id: 0,
                            amount: draft.amount ?? 0,
                            payable_to: draft.check.payableTo,
                            national_id: draft.check.nationalId,
                            due_date: draft.check.dueDate ?? "",
                          },
                        }
                      : { CarExchange: { car_id: draft.exchangeCarId ?? 0 } },
              );
              return (
                <PaymentRecordCard
                  key={draft.localId}
                  kind={draft.kind}
                  status={draft.status}
                  amount={draft.amount}
                  paidAt={draft.paidAt}
                  details={description.details}
                  onEdit={() => openForEdit(index)}
                  onRemove={() => setRemovingIndex(index)}
                />
              );
            })}
          </AnimatePresence>
          <div className="flex justify-start">
            <Button type="button" variant="outline" size="sm" onClick={openForAdd}>
              <Plus className="size-4" aria-hidden />
              افزودن پرداخت دیگر
            </Button>
          </div>
        </div>
      )}

      <FinancialSummary price={price} payments={value} compact />

      <PaymentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initial={editingDraft}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={removingIndex != null}
        onOpenChange={(open) => {
          if (!open) setRemovingIndex(null);
        }}
        title="حذف رکورد پرداخت"
        description="این ردیف از فرم حذف می‌شود. تا قبل از ذخیرهٔ نهایی قرارداد، هیچ رکوردی در بک‌اند ساخته نشده است."
        confirmLabel="حذف"
        destructive
        onConfirm={handleRemove}
      />
    </div>
  );
}
