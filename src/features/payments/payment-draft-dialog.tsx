import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { JalaliDatePicker } from "@/components/ui/date-picker";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RialInput } from "@/components/ui/rial-input";
import { methodIcon, METHOD_LABELS, BANK_TRANSFER_TYPE_LABELS } from "@/components/common/domain-badges";
import { formatRial, toPersianDigits } from "@/utils/format";
import { cn } from "@/utils/cn";
import { useKnownCars } from "@/hooks/use-cars";
import { validatePaymentDraft, newPaymentDraft, type PaymentDraft } from "./payment-draft";
import type { BankTransferTag, PaymentStatus, StagedMethodTag } from "@/types/domain";

const METHODS: ReadonlyArray<StagedMethodTag> = ["BankTransfer", "Check", "CarExchange"];

const BANK_TYPES: ReadonlyArray<BankTransferTag> = ["CardToCard", "IbanToIban"];

const STATUS_OPTIONS: ReadonlyArray<{ value: PaymentStatus; label: string }> = [
  { value: "Pending", label: "در انتظار وصول" },
  { value: "Completed", label: "وصول‌شده" },
  { value: "Cancelled", label: "لغو‌شده" },
];

/**
 * Focused dialog that edits a single payment draft. Used by the payments
 * page (create) and the contract wizard (add/edit staged payments).
 * The status field appears for checks only — other methods have no status
 * in the backend.
 */
export function PaymentDraftDialog({
  open,
  onOpenChange,
  initial,
  title,
  submitLabel,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: PaymentDraft;
  title: string;
  submitLabel: string;
  /** Called with the updated draft when validation passes. */
  onSubmit: (draft: PaymentDraft) => void;
}) {
  const cars = useKnownCars();
  const [draft, setDraft] = useState<PaymentDraft>(() => initial ?? newPaymentDraft());
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reopening for a fresh entry must not show the previous draft.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open && !wasOpen.current) {
      setDraft(initial ?? newPaymentDraft());
      setErrors({});
    }
    wasOpen.current = open;
  }, [open, initial]);

  function patch(next: Partial<PaymentDraft>) {
    setDraft((d) => ({ ...d, ...next }));
  }

  function submit() {
    const nextErrors = validatePaymentDraft(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit(draft);
    onOpenChange(false);
  }

  const err = (key: keyof PaymentDraft) => errors[key];
  const sourceLabel = draft.bankType === "IbanToIban" ? "شبا مبدأ" : "شماره کارت مبدأ";
  const destLabel = draft.bankType === "IbanToIban" ? "شبا مقصد" : "شماره کارت مقصد";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={title} description="مبلغ هر پرداخت مستقل ثبت می‌شود و جمع آن‌ها در قرارداد لحاظ می‌گردد." size="md">
        <div className="space-y-4">
          <Field label="روش پرداخت" required error={undefined}>
            <div className="grid grid-cols-3 gap-2">
              {METHODS.map((tag) => {
                const Icon = methodIcon(tag);
                const active = draft.methodTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => patch({ methodTag: tag })}
                    className={cn(
                      "flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-medium transition-colors",
                      active
                        ? "border-brand bg-brand-soft text-brand-on-soft"
                        : "border-line-strong bg-surface text-ink-2 hover:border-ink-3/50",
                    )}
                  >
                    <Icon size={17} strokeWidth={active ? 2.2 : 1.8} />
                    {METHOD_LABELS[tag]}
                  </button>
                );
              })}
            </div>
          </Field>

          {/* Same group-box treatment as the method sections below, so the
              amount reads as part of one unified form. */}
          <div className="rounded-xl border border-line bg-surface-2/50 p-3.5">
            <Field label="مبلغ" required error={err("amount")} hint={draft.amount ? formatRial(Number(draft.amount)) : "به ریال"}>
              <RialInput
                value={draft.amount}
                onChange={(raw) => patch({ amount: raw })}
                invalid={!!err("amount")}
                placeholder="۰"
              />
            </Field>
          </div>

          {draft.methodTag === "BankTransfer" && (
            <div className="space-y-3 rounded-xl border border-line bg-surface-2/50 p-3.5">
              <Field label="نوع انتقال" required>
                <div className="grid grid-cols-2 gap-2">
                  {BANK_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => patch({ bankType: type })}
                      className={cn(
                        "rounded-lg border px-3 py-2 text-[13px] font-medium transition-colors",
                        draft.bankType === type
                          ? "border-brand bg-brand-soft text-brand-on-soft"
                          : "border-line text-ink-2 hover:border-ink-3/50",
                      )}
                    >
                      {BANK_TRANSFER_TYPE_LABELS[type]}
                    </button>
                  ))}
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label={sourceLabel} required error={err("sourceAccount")}>
                  <Input dir="ltr" className="text-end text-[13px]" placeholder={draft.bankType === "IbanToIban" ? "IR..." : "مثلاً ۶۰۳۷۹۹۱۰..."} value={draft.sourceAccount} onChange={(e) => patch({ sourceAccount: e.target.value })} invalid={!!err("sourceAccount")} />
                </Field>
                <Field label="نام صاحب حساب مبدأ" required error={err("sourceHolder")}>
                  <Input value={draft.sourceHolder} onChange={(e) => patch({ sourceHolder: e.target.value })} invalid={!!err("sourceHolder")} />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label={destLabel} required error={err("destAccount")}>
                  <Input dir="ltr" className="text-end text-[13px]" placeholder={draft.bankType === "IbanToIban" ? "IR..." : "مثلاً ۶۰۳۷۹۹۱۰..."} value={draft.destAccount} onChange={(e) => patch({ destAccount: e.target.value })} invalid={!!err("destAccount")} />
                </Field>
                <Field label="نام صاحب حساب مقصد" required error={err("destHolder")}>
                  <Input value={draft.destHolder} onChange={(e) => patch({ destHolder: e.target.value })} invalid={!!err("destHolder")} />
                </Field>
              </div>
              <Field label="تاریخ انتقال" required error={err("transferDate")}>
                <JalaliDatePicker value={draft.transferDate} onChange={(iso) => patch({ transferDate: iso })} />
              </Field>
            </div>
          )}

          {draft.methodTag === "Check" && (
            <div className="space-y-3 rounded-xl border border-line bg-surface-2/50 p-3.5">
              <div className="grid grid-cols-2 gap-3">
                <Field label="در وجه" required error={err("payableTo")}>
                  <Input value={draft.payableTo} onChange={(e) => patch({ payableTo: e.target.value })} invalid={!!err("payableTo")} />
                </Field>
                <Field label="کد ملی دریافت‌کننده" required error={err("checkNationalId")}>
                  <Input dir="ltr" className="text-end" inputMode="numeric" value={draft.checkNationalId} onChange={(e) => patch({ checkNationalId: e.target.value })} invalid={!!err("checkNationalId")} />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="شماره چک (اختیاری)" hint="در صورت درج روی چک">
                  <Input
                    dir="ltr"
                    className="text-end"
                    inputMode="numeric"
                    placeholder="مثلاً ۱۲۳۴۵۶"
                    value={draft.checkNumber}
                    onChange={(e) => patch({ checkNumber: e.target.value })}
                  />
                </Field>
                <Field label="تاریخ سررسید" required error={err("dueDate")}>
                  <JalaliDatePicker value={draft.dueDate} onChange={(iso) => patch({ dueDate: iso })} />
                </Field>
              </div>
              <Field label="وضعیت چک" required>
                <div className="grid gap-1.5">
                  {STATUS_OPTIONS.map((option) => (
                    <label
                      key={option.value}
                      className={cn(
                        "flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-[13px] transition-colors",
                        draft.status === option.value
                          ? "border-brand bg-brand-soft text-brand-on-soft"
                          : "border-line text-ink-2 hover:border-ink-3/50",
                      )}
                    >
                      <input
                        type="radio"
                        name="payment-status"
                        className="accent-brand"
                        checked={draft.status === option.value}
                        onChange={() => patch({ status: option.value })}
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
              </Field>
            </div>
          )}

          {draft.methodTag === "CarExchange" && (
            <div className="rounded-xl border border-line bg-surface-2/50 p-3.5">
              {cars.length === 0 ? (
                <p className="text-[13px] leading-6 text-ink-2">
                  هنوز خودرویی در این نشست ثبت یا بازیابی نشده است. ابتدا از بخش «خودروها» خودروی معاوضه‌ای را ثبت کنید، سپس شناسه آن را وارد کنید.
                </p>
              ) : (
                <Field label="انتخاب خودروی معاوضه‌ای" required error={err("exchangeCarId")}>
                  <div className="grid max-h-40 gap-1.5 overflow-y-auto">
                    {cars.map((car) => (
                      <button
                        key={car.id}
                        type="button"
                        onClick={() => patch({ exchangeCarId: car.id })}
                        className={cn(
                          "flex items-center justify-between rounded-lg border px-3 py-2 text-[13px] transition-colors",
                          draft.exchangeCarId === car.id
                            ? "border-brand bg-brand-soft text-brand-on-soft"
                            : "border-line bg-surface text-ink-2 hover:border-ink-3/50",
                        )}
                      >
                        <span className="font-medium">{car.vehicle_type ?? "خودرو"}</span>
                        <span className="text-xs text-ink-3">شناسه: {toPersianDigits(car.id)}</span>
                      </button>
                    ))}
                  </div>
                </Field>
              )}
              {cars.length > 0 && (
                <p className="mt-1.5 text-xs text-ink-3">
                  مقدار «مبلغ» بالا به‌عنوان ارزش توافق‌شده خودروی معاوضه‌ای از مبلغ قرارداد کسر می‌شود.
                </p>
              )}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              انصراف
            </Button>
            <Button onClick={submit}>{submitLabel}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
