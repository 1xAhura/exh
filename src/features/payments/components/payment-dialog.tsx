/**
 * Payment add/edit dialog.
 *
 * One dialog handles all four method kinds through a zod discriminated union;
 * only the fields that exist in the Rust backend are collected:
 *   Cash          -> amount + status + optional paid_at
 *   BankTransfer  -> source/destination IBAN + holder names + amount + date
 *                    (backend has no tracking-number / bank-name fields)
 *   Check         -> amount + payable_to + national_id + due_date
 *                    (backend has no check-number / bank / issue-date fields)
 *   CarExchange   -> car_id of an existing vehicle + amount of agreed value
 *
 * The output is a `PaymentDraft` consumed by the collection editor; the draft
 * is converted to the exact `CreatePayment` payload when the contract is saved.
 */

import * as React from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Banknote,
  CarFront,
  Landmark,
  Plus,
  ReceiptText,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { JalaliDateInput } from "@/components/forms/jalali-date-input";
import { AmountInput } from "@/components/forms/amount-input";
import { NationalIdInput } from "@/components/forms/national-id-input";
import { useCreateCar } from "@/features/vehicles/hooks/use-car";
import { useDirectoryStore } from "@/stores/directory.store";
import {
  createEmptyDraft,
  DEFAULT_STATUS_BY_KIND,
  type PaymentDraft,
  type PaymentDraftKind,
} from "../types/payment.types";
import { cn } from "@/lib/utils";
import { toPersianDigits } from "@/lib/formatters/digits";
import { carDisplayField } from "@/features/vehicles/types/car.types";

/* ------------------------------- schema ---------------------------------- */

const paymentStatusSchema = z.enum(["Pending", "Completed", "Cancelled"]);

const amountSchema = z
  .number()
  .nullable()
  .superRefine((value, ctx) => {
    if (value === null) {
      ctx.addIssue({ code: "custom", message: "مبلغ پرداخت را وارد کنید." });
      return;
    }
    if (!Number.isSafeInteger(value) || value <= 0) {
      ctx.addIssue({
        code: "custom",
        message: "مبلغ باید عدد صحیح بزرگ‌تر از صفر باشد.",
      });
    }
  });

const paidAtSchema = z.string().nullable();

function requiredDate(message: string) {
  return z.string().nullable().superRefine((value, ctx) => {
    if (value === null || value === "") {
      ctx.addIssue({ code: "custom", message });
    }
  });
}

const cashFormSchema = z.object({
  kind: z.literal("Cash"),
  amount: amountSchema,
  paidAt: paidAtSchema,
  status: paymentStatusSchema,
});

const transferFormSchema = z.object({
  kind: z.literal("BankTransfer"),
  amount: amountSchema,
  sourceIban: z.string().min(1, "شماره شبا حساب مبدا را وارد کنید."),
  sourceHolder: z.string().min(1, "نام صاحب حساب مبدا را وارد کنید."),
  destinationIban: z.string().min(1, "شماره شبا حساب مقصد را وارد کنید."),
  destinationHolder: z.string().min(1, "نام صاحب حساب مقصد را وارد کنید."),
  transferDate: requiredDate("تاریخ انتقال را وارد کنید."),
  paidAt: paidAtSchema,
  status: paymentStatusSchema,
});

const checkFormSchema = z.object({
  kind: z.literal("Check"),
  amount: amountSchema,
  payableTo: z.string().min(1, "نام درِ وجه چک را وارد کنید."),
  nationalId: z.string().min(1, "کد ملی گیرنده چک را وارد کنید."),
  dueDate: requiredDate("تاریخ سررسید چک را وارد کنید."),
  paidAt: paidAtSchema,
  status: paymentStatusSchema,
});

const exchangeFormSchema = z.object({
  kind: z.literal("CarExchange"),
  amount: amountSchema,
  carId: z
    .number()
    .nullable()
    .superRefine((value, ctx) => {
      if (value === null || !Number.isSafeInteger(value) || value <= 0) {
        ctx.addIssue({ code: "custom", message: "خودرو معوض را انتخاب کنید." });
      }
    }),
  paidAt: paidAtSchema,
  status: paymentStatusSchema,
});

const paymentFormSchema = z.discriminatedUnion("kind", [
  cashFormSchema,
  transferFormSchema,
  checkFormSchema,
  exchangeFormSchema,
]);

export type PaymentFormValues = z.infer<typeof paymentFormSchema>;

/* ------------------------------ defaults ---------------------------------- */

function defaultsForKind(kind: PaymentDraftKind, seed: PaymentDraft | null): PaymentFormValues {
  const amount = seed?.amount ?? null;
  const paidAt = seed?.paidAt ?? null;
  const status = seed?.status ?? DEFAULT_STATUS_BY_KIND[kind];
  switch (kind) {
    case "Cash":
      return { kind, amount, paidAt, status };
    case "BankTransfer":
      return {
        kind,
        amount,
        sourceIban: seed?.transfer.sourceIban ?? "",
        sourceHolder: seed?.transfer.sourceHolder ?? "",
        destinationIban: seed?.transfer.destinationIban ?? "",
        destinationHolder: seed?.transfer.destinationHolder ?? "",
        transferDate: seed?.transfer.transferDate ?? null,
        paidAt,
        status,
      };
    case "Check":
      return {
        kind,
        amount,
        payableTo: seed?.check.payableTo ?? "",
        nationalId: seed?.check.nationalId ?? "",
        dueDate: seed?.check.dueDate ?? null,
        paidAt,
        status,
      };
    case "CarExchange":
      return { kind, amount, carId: seed?.exchangeCarId ?? null, paidAt, status };
  }
}

/* ---------------------------- method metadata ------------------------------ */

const METHOD_META: Array<{
  kind: PaymentDraftKind;
  title: string;
  description: string;
  icon: typeof Banknote;
}> = [
  { kind: "Cash", title: "نقدی", description: "پرداخت نقدی در بنگاه", icon: Banknote },
  { kind: "BankTransfer", title: "انتقال بانکی", description: "حواله یا کارت‌به‌کارت", icon: Landmark },
  { kind: "Check", title: "چک", description: "چک پرداختی با سررسید", icon: ReceiptText },
  { kind: "CarExchange", title: "تبدیل خودرو", description: "ارزش‌گذاری خودرو معوض", icon: CarFront },
];

/* ------------------------------ component --------------------------------- */

export interface PaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Existing draft when editing; null when adding. */
  initial: PaymentDraft | null;
  defaultKind?: PaymentDraftKind;
  onSubmit: (draft: PaymentDraft) => void;
}

export function PaymentDialog({
  open,
  onOpenChange,
  initial,
  defaultKind = "Cash",
  onSubmit,
}: PaymentDialogProps) {
  const knownCars = useDirectoryStore((s) => s.cars);
  const [nestedCarOpen, setNestedCarOpen] = React.useState(false);

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: defaultsForKind(initial?.kind ?? defaultKind, initial),
  });

  // Re-seed defaults whenever the dialog opens for a different target.
  React.useEffect(() => {
    if (open) {
      form.reset(defaultsForKind(initial?.kind ?? defaultKind, initial));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial, defaultKind]);

  const kind = form.watch("kind");
  const status = form.watch("status");

  const switchKind = (nextKind: PaymentDraftKind) => {
    const current = form.getValues();
    if (initial) {
      // Editing an existing draft: keep the user-chosen status, reseed fields.
      form.reset(defaultsForKind(nextKind, initial));
    } else {
      // Fresh entry: apply the new method's default status but keep the
      // amount the user may already have typed.
      form.reset(
        defaultsForKind(nextKind, {
          ...createEmptyDraft(nextKind),
          amount: current.amount ?? null,
        }),
      );
    }
  };

  const handleSubmit = form.handleSubmit((values) => {
    const base = initial ?? createEmptyDraft(values.kind);
    let draft: PaymentDraft;
    switch (values.kind) {
      case "Cash":
        draft = {
          ...base,
          kind: "Cash",
          amount: values.amount,
          paidAt: values.paidAt ?? null,
          status: values.status,
        };
        break;
      case "BankTransfer":
        draft = {
          ...base,
          kind: "BankTransfer",
          amount: values.amount,
          paidAt: values.paidAt ?? null,
          status: values.status,
          transfer: {
            sourceIban: values.sourceIban,
            sourceHolder: values.sourceHolder,
            destinationIban: values.destinationIban,
            destinationHolder: values.destinationHolder,
            transferDate: values.transferDate ?? null,
          },
        };
        break;
      case "Check":
        draft = {
          ...base,
          kind: "Check",
          amount: values.amount,
          paidAt: values.paidAt ?? null,
          status: values.status,
          check: {
            payableTo: values.payableTo,
            nationalId: values.nationalId,
            dueDate: values.dueDate ?? null,
          },
        };
        break;
      case "CarExchange":
        draft = {
          ...base,
          kind: "CarExchange",
          amount: values.amount,
          paidAt: values.paidAt ?? null,
          status: values.status,
          exchangeCarId: values.carId ?? null,
        };
        break;
    }
    onSubmit(draft);
    onOpenChange(false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {initial ? "ویرایش پرداخت" : "افزودن پرداخت"}
          </DialogTitle>
          <DialogDescription>
            نوع پرداخت را انتخاب کنید و اطلاعات مربوطه را مطابق قرارداد کاغذی
            وارد کنید.
          </DialogDescription>
        </DialogHeader>

        <FormProvider {...form}>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Method selection */}
            <FormField
              control={form.control}
              name="kind"
              render={() => (
                <FormItem>
                  <FormLabel>نوع پرداخت</FormLabel>
                  <RadioGroup
                    value={kind}
                    onValueChange={(value) => switchKind(value as PaymentDraftKind)}
                    className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                  >
                    {METHOD_META.map((meta) => {
                      const Icon = meta.icon;
                      return (
                        <label
                          key={meta.kind}
                          className={cn(
                            "flex cursor-pointer flex-col items-center gap-1.5 rounded-md border p-3 text-center transition-colors",
                            kind === meta.kind
                              ? "border-primary bg-accent/60"
                              : "hover:bg-muted/60",
                          )}
                        >
                          <RadioGroupItem value={meta.kind} className="sr-only" />
                          <Icon
                            className={cn(
                              "size-5",
                              kind === meta.kind ? "text-primary" : "text-muted-foreground",
                            )}
                            aria-hidden
                          />
                          <span className="text-sm font-medium">{meta.title}</span>
                          <span className="text-[10px] leading-tight text-muted-foreground">
                            {meta.description}
                          </span>
                        </label>
                      );
                    })}
                  </RadioGroup>
                </FormItem>
              )}
            />

            <Separator />

            {/* Shared amount */}
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>مبلغ (ریال)</FormLabel>
                  <FormControl>
                    <AmountInput
                      value={field.value ?? null}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Kind-specific fields */}
            {kind === "BankTransfer" ? <TransferFields form={form} /> : null}
            {kind === "Check" ? <CheckFields form={form} /> : null}
            {kind === "CarExchange" ? (
              <ExchangeFields
                form={form}
                knownCars={knownCars}
                onOpenNestedCar={() => setNestedCarOpen(true)}
              />
            ) : null}

            {/* Status + registration date */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>وضعیت</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Pending">در انتظار وصول</SelectItem>
                        <SelectItem value="Completed">تکمیل‌شده</SelectItem>
                        <SelectItem value="Cancelled">لغوشده</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      {status === "Pending"
                        ? "ثبت‌شده ولی هنوز وصول نشده (مثل چک با سررسید آینده)."
                        : status === "Completed"
                          ? "وصول/انجام‌شده."
                          : "ناتمام و بدون اثر در جمع‌بندی مالی."}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="paidAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>تاریخ ثبت پرداخت</FormLabel>
                    <FormControl>
                      <JalaliDateInput
                        value={field.value ?? null}
                        onChange={(iso) => field.onChange(iso)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button type="submit">{initial ? "ذخیره تغییرات" : "افزودن پرداخت"}</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                انصراف
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>

      <NestedCarDialog
        open={nestedCarOpen}
        onOpenChange={setNestedCarOpen}
        onCreated={(carId) => {
          form.setValue("carId", carId, { shouldValidate: true });
        }}
      />
    </Dialog>
  );
}

/* --------------------------- kind field groups ----------------------------- */

type FormInstance = ReturnType<typeof useForm<PaymentFormValues>>;

function TransferFields({ form }: { form: FormInstance }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <FormField
        control={form.control}
        name="sourceIban"
        render={({ field }) => (
          <FormItem>
            <FormLabel>شبا حساب مبدا</FormLabel>
            <FormControl>
              <Input
                dir="ltr"
                className="tabular text-start"
                placeholder="IR..."
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="sourceHolder"
        render={({ field }) => (
          <FormItem>
            <FormLabel>صاحب حساب مبدا</FormLabel>
            <FormControl>
              <Input
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="destinationIban"
        render={({ field }) => (
          <FormItem>
            <FormLabel>شبا حساب مقصد</FormLabel>
            <FormControl>
              <Input
                dir="ltr"
                className="tabular text-start"
                placeholder="IR..."
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="destinationHolder"
        render={({ field }) => (
          <FormItem>
            <FormLabel>صاحب حساب مقصد</FormLabel>
            <FormControl>
              <Input
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="transferDate"
        render={({ field }) => (
          <FormItem>
            <FormLabel>تاریخ انتقال</FormLabel>
            <FormControl>
              <JalaliDateInput
                value={field.value || null}
                onChange={(iso) => field.onChange(iso ?? "")}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}

function CheckFields({ form }: { form: FormInstance }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <FormField
        control={form.control}
        name="payableTo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>در وجه</FormLabel>
            <FormControl>
              <Input
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="nationalId"
        render={({ field }) => (
          <FormItem>
            <FormLabel>کد ملی گیرنده</FormLabel>
            <FormControl>
              <NationalIdInput
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="dueDate"
        render={({ field }) => (
          <FormItem>
            <FormLabel>تاریخ سررسید</FormLabel>
            <FormControl>
              <JalaliDateInput
                value={field.value || null}
                onChange={(iso) => field.onChange(iso ?? "")}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}

function ExchangeFields({
  form,
  knownCars,
  onOpenNestedCar,
}: {
  form: FormInstance;
  knownCars: Record<number, { id: number; vehicle_type: string | null; license_plate: string | null }>;
  onOpenNestedCar: () => void;
}) {
  const entries = Object.values(knownCars).sort((a, b) => b.id - a.id);
  return (
    <div className="space-y-3">
      <FormField
        control={form.control}
        name="carId"
        render={({ field }) => (
          <FormItem>
            <FormLabel>خودرو معوض</FormLabel>
            <div className="flex items-center gap-2">
              <Select
                value={field.value != null ? String(field.value) : undefined}
                onValueChange={(value) => field.onChange(Number(value))}
              >
                <FormControl>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="انتخاب از وسایل ثبت‌شده" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {entries.map((car) => (
                    <SelectItem key={car.id} value={String(car.id)}>
                      {carDisplayField(car.vehicle_type)} (#{toPersianDigits(car.id)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant="outline"
                onClick={onOpenNestedCar}
                className="shrink-0"
              >
                <Plus className="size-4" aria-hidden />
                وسیله جدید
              </Button>
            </div>
            {entries.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                هنوز وسیله‌ای از این دستگاه ثبت نشده است؛ با «وسیله جدید» خودرو
                معوض را ثبت کنید.
              </p>
            ) : null}
            <FormMessage />
          </FormItem>
        )}
      />
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        مبلغ بالای فرم باید «ارزش توافق‌شدهٔ خودرو معوض» باشد؛ این ارزش در
        جمع‌بندی مالی به‌عنوان پوشش معامله محاسبه می‌شود.
      </p>
    </div>
  );
}

/* ---------------------------- nested car dialog ---------------------------- */

function NestedCarDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (carId: number, vehicleType: string | null) => void;
}) {
  const createCar = useCreateCar({
    silent: false,
    onSuccess: (car) => {
      onCreated(car.id, car.vehicle_type);
      onOpenChange(false);
    },
  });

  const nestedForm = useForm<{ car: { vehicle_type: string } }>({
    defaultValues: { car: { vehicle_type: "" } },
  });

  const submit = nestedForm.handleSubmit((values) => {
    createCar.mutate({
      vehicle_type: values.car.vehicle_type,
      police_registration_number: "",
      engine_number: "",
      chassis_number: "",
      production_year: "",
      color: "",
      license_plate: "",
    });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>ثبت سریع وسیله معوض</DialogTitle>
          <DialogDescription>
            حداقل نوع خودرو را وارد کنید. رکورد واقعاً در بک‌اند ثبت می‌شود و
            شناسه آن در پرداخت استفاده خواهد شد؛ پس از بازشدن فرم می‌توانید
            بقیه مشخصات را از بخش وسیله نقلیه تکمیل کنید.
          </DialogDescription>
        </DialogHeader>
        <FormProvider {...nestedForm}>
          <form onSubmit={submit} className="space-y-3">
            <FormField
              control={nestedForm.control}
              name="car.vehicle_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>نوع وسیله نقلیه</FormLabel>
                  <FormControl>
                    <Input
                      value={field.value ?? ""}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      placeholder="مثال: رنو ۵"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={createCar.isPending}>
                {createCar.isPending ? "در حال ثبت…" : "ثبت و انتخاب"}
              </Button>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                انصراف
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
