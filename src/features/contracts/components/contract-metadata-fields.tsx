/**
 * Contract metadata fields: type, date, price, settlement status and the
 * optional agreed terms supported by the backend (withdrawal penalty,
 * document-transfer deadline, delivery date/time).
 * Typed directly against ContractFormValues — used only in the contract form.
 */

import * as React from "react";
import type { Control } from "react-hook-form";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { JalaliDateInput } from "@/components/forms/jalali-date-input";
import { TimeInput } from "@/components/forms/time-input";
import { AmountInput } from "@/components/forms/amount-input";
import { IntegerInput } from "@/components/forms/integer-input";
import type { ContractFormValues } from "../schemas/contract-form.schema";
import { cn } from "@/lib/utils";
import { CONTRACT_STATUS_LABELS } from "@/lib/constants/labels";
import { crumb } from "@/lib/dev-breadcrumbs";

export function ContractMetadataFields({
  control,
}: {
  control: Control<ContractFormValues>;
}) {
  /* Diagnostic: records that a render reached a committed state. If the
     renderer dies between C2 and C3, the crash is in the paint stage. */
  React.useEffect(() => {
    crumb("C3 committed");
  });

  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      {/* Contract type */}
      <FormField
        control={control}
        name="contractType"
        render={({ field }) => (
          <FormItem>
            <FormLabel>نوع قرارداد</FormLabel>
            <FormControl>
              <RadioGroup
                /* "" (not undefined) keeps the group controlled for its whole
                   lifetime; undefined makes Radix start uncontrolled and flip
                   to controlled on first selection, which emits React's
                   controlled/uncontrolled warning and re-binds internals
                   mid-lifetime. "" simply means "no option selected yet". */
                value={field.value ?? ""}
                onPointerDown={() => crumb("C0 pointerdown")}
                onValueChange={(next) => {
                  crumb("C1 change:" + next);
                  field.onChange(next);
                  crumb("C2 onChange done");
                }}
                className="grid grid-cols-2 gap-2"
              >
                {(
                  [
                    {
                      value: "Purchase",
                      title: "خرید",
                      description: "بنگاه ثبت‌کننده خریدار است",
                    },
                    {
                      value: "Sale",
                      title: "فروش",
                      description: "بنگاه ثبت‌کننده فروشنده است",
                    },
                  ] as const
                ).map((option) => (
                  <label
                    key={option.value}
                    /* Compat test build: solid tokens, no alpha color-mix and
                       no transition on the selection change (suspected crash
                       trigger in some WebView engines). */
                    className={cn(
                      "flex cursor-pointer flex-col gap-1 rounded-md border p-3",
                      field.value === option.value
                        ? "border-primary bg-accent"
                        : "hover:bg-muted",
                    )}
                  >
                    <RadioGroupItem value={option.value} className="sr-only" />
                    <span className="text-sm font-semibold">{option.title}</span>
                    <span className="text-[11px] leading-tight text-muted-foreground">
                      {option.description}
                    </span>
                  </label>
                ))}
              </RadioGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Date */}
      <FormField
        control={control}
        name="date"
        render={({ field }) => (
          <FormItem>
            <FormLabel>تاریخ قرارداد</FormLabel>
            <FormControl>
              <JalaliDateInput
                value={field.value ?? null}
                onChange={(iso) => field.onChange(iso)}
                allowClear={false}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Price */}
      <FormField
        control={control}
        name="price"
        render={({ field }) => (
          <FormItem>
            <FormLabel>مبلغ کل معامله (ریال)</FormLabel>
            <FormControl>
              <AmountInput
                value={field.value ?? null}
                onChange={field.onChange}
                placeholder="0"
              />
            </FormControl>
            <FormDescription>
              مبلغ توافق‌شدهٔ فروش خودرو؛ مستقل از رکوردهای پرداخت است.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Status */}
      <FormField
        control={control}
        name="status"
        render={({ field }) => (
          <FormItem>
            <FormLabel>وضعیت تسویه</FormLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="Unpaid">{CONTRACT_STATUS_LABELS.Unpaid}</SelectItem>
                <SelectItem value="Paid">{CONTRACT_STATUS_LABELS.Paid}</SelectItem>
              </SelectContent>
            </Select>
            <FormDescription>
              در صورت تسویه کامل همین امروز می‌توانید «تسویه‌شده» را انتخاب کنید؛
              این مقدار بعداً از صفحه قرارداد هم قابل تغییر است.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Optional agreed terms */}
      <FormField
        control={control}
        name="withdrawalPenalty"
        render={({ field }) => (
          <FormItem>
            <FormLabel>جریمه انصراف (اختیاری، ریال)</FormLabel>
            <FormControl>
              <AmountInput
                value={field.value ?? null}
                onChange={field.onChange}
                showWords={false}
              />
            </FormControl>
            <FormDescription>
              مبلغ بند ۳ قرارداد؛ در صورت خالی بودن، ثبت نمی‌شود.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="documentTransferDeadlineDays"
        render={({ field }) => (
          <FormItem>
            <FormLabel>مهلت انتقال سند (اختیاری، روز)</FormLabel>
            <FormControl>
              <IntegerInput
                value={field.value ?? null}
                onChange={field.onChange}
                placeholder="15"
              />
            </FormControl>
            <FormDescription>
              بند ۴ قرارداد: حداکثر روزهای مراجعه به دفترخانه.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="deliveryDate"
        render={({ field }) => (
          <FormItem>
            <FormLabel>تاریخ تحویل خودرو (اختیاری)</FormLabel>
            <FormControl>
              <JalaliDateInput value={field.value ?? null} onChange={(iso) => field.onChange(iso)} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="deliveryTime"
        render={({ field }) => (
          <FormItem>
            <FormLabel>ساعت تحویل (اختیاری)</FormLabel>
            <FormControl>
              <TimeInput value={field.value ?? null} onChange={field.onChange} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
