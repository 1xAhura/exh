/**
 * Contract creation form — the main data-entry workflow.
 *
 * Organization (deliberately NOT one giant form):
 *   1. Parties (seller / buyer blocks: new person or verified existing id)
 *   2. Vehicle (new car or verified existing id)
 *   3. Contract metadata (type, Jalali date, price, status, optional terms)
 *   4. Payments (dynamic mixed collection editor)
 *   + sticky side panel: live financial summary, submission progress,
 *     partial-creation report, unsaved-changes guard.
 *
 * Submission runs the ordered backend workflow (see use-create-contract.ts).
 */

import * as React from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useBlocker } from "react-router-dom";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { SectionCard } from "@/components/common/section-card";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { FinancialSummary } from "@/features/payments/components/financial-summary";
import { PaymentCollectionEditor } from "@/features/payments/components/payment-collection-editor";
import { PersonRefBlock } from "@/features/people/components/person-ref-block";
import { CarRefBlock } from "@/features/vehicles/components/car-ref-block";
import { ContractMetadataFields } from "@/features/contracts/components/contract-metadata-fields";
import { ContractConditionsCard } from "@/features/contracts/components/contract-conditions-card";
import {
  contractFormSchema,
  collectRefIssues,
  defaultContractFormValues,
  type ContractFormValues,
} from "@/features/contracts/schemas/contract-form.schema";
import { useCreateContractWorkflow } from "@/features/contracts/hooks/use-create-contract";
import { findIncompleteDraft } from "@/features/payments/schemas/payment-draft.schema";
import { toast } from "@/components/ui/toaster";
import { formatCount } from "@/lib/formatters/money";
import { todayIso } from "@/lib/formatters/jalali";

export function ContractForm() {
  const navigate = useNavigate();
  const workflow = useCreateContractWorkflow({
    onDone: (contractId) => navigate(`/contracts/${contractId}`),
  });

  const form = useForm<ContractFormValues>({
    resolver: zodResolver(contractFormSchema),
    mode: "onTouched",
    defaultValues: { ...defaultContractFormValues(), date: todayIso() },
  });

  const price = form.watch("price");
  const payments = form.watch("payments");
  const isDirty = form.formState.isDirty;

  /* ------------------------- unsaved changes guard ------------------------- */
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty &&
      !workflow.isPending &&
      (currentLocation.pathname !== nextLocation.pathname ||
        currentLocation.search !== nextLocation.search),
  );

  /* ------------------------------ submission ------------------------------- */
  const onSubmit = form.handleSubmit(
    (values) => {
      const refIssues = collectRefIssues(values);
      if (refIssues.length > 0) {
        for (const issue of refIssues) {
          form.setError(issue.path, { message: issue.message });
        }
        scrollToFirstError();
        return;
      }
      const incomplete = findIncompleteDraft(values.payments);
      if (incomplete) {
        toast.error(incomplete.message, {
          description: "پرداخت مربوطه را با دکمهٔ ویرایش کامل کنید.",
        });
        return;
      }
      workflow.mutate(values);
    },
    () => {
      scrollToFirstError();
    },
  );

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    void onSubmit(event);
  };

  return (
    <>
      {blocker.state === "blocked" ? (
        <ConfirmDialog
          open
          destructive
          title="ترک صفحه ثبت قرارداد؟"
          description="تغییرات واردشده ذخیره نشده و با خروج از این صفحه از بین می‌رود."
          confirmLabel="خروج بدون ذخیره"
          cancelLabel="ادامهٔ ثبت"
          onConfirm={() => blocker.proceed()}
          onOpenChange={(open) => {
            if (!open) blocker.reset();
          }}
        />
      ) : null}

      <FormProvider {...form}>
        <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
          {/* ------------------------------ main column ------------------------------ */}
          <div className="min-w-0 space-y-6">
            <SectionCard
              id="section-parties"
              index={1}
              title="طرفین معامله"
              description="هر طرف را می‌توانید تازه ثبت کنید یا با شناسهٔ موجود و بررسی مستقیم در بک‌اند انتخاب کنید."
            >
              <div className="space-y-5">
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-primary">فروشنده</h3>
                  <PersonRefBlock
                    control={form.control}
                    roleLabel="فروشنده"
                    sourceName="sellerSource"
                    idName="sellerExistingId"
                    newBaseName="sellerNew"
                  />
                </div>
                <div className="border-t border-dashed pt-5">
                  <h3 className="mb-2 text-sm font-semibold text-primary">خریدار</h3>
                  <PersonRefBlock
                    control={form.control}
                    roleLabel="خریدار"
                    sourceName="buyerSource"
                    idName="buyerExistingId"
                    newBaseName="buyerNew"
                  />
                </div>
              </div>
            </SectionCard>

            <SectionCard
              id="section-vehicle"
              index={2}
              title="مشخصات وسیله نقلیه"
              description="مشخصات خودروی موضوع معامله مطابق سند و قرارداد کاغذی."
            >
              <CarRefBlock
                control={form.control}
                sourceName="carSource"
                idName="carExistingId"
                newBaseName="carNew"
              />
            </SectionCard>

            <SectionCard
              id="section-metadata"
              index={3}
              title="اطلاعات قرارداد"
              description="نوع معامله، تاریخ، مبلغ کل و شرایط توافقی پشتیبانی‌شده در بک‌اند."
            >
              <ContractMetadataFields control={form.control} />
            </SectionCard>

            <SectionCard
              id="section-payments"
              index={4}
              title="پرداخت‌ها"
              description="ترکیبی نامحدود از نقدی، انتقال بانکی، چک و تبدیل خودرو؛ رکوردها هنگام ذخیرهٔ نهایی در بک‌اند ساخته می‌شوند."
            >
              <PaymentCollectionEditor
                value={payments}
                onChange={(next) => form.setValue("payments", next, { shouldValidate: false })}
                price={price ?? null}
              />
            </SectionCard>

            <ContractConditionsCard />
          </div>

          {/* ----------------------------- side panel ----------------------------- */}
          <aside className="lg:sticky lg:top-20 lg:self-start">
            <div className="space-y-4">
              <FinancialSummary price={price ?? null} payments={payments} />

              {/* Progress while the ordered workflow runs */}
              {workflow.isPending && workflow.progress ? (
                <div className="rounded-lg border bg-card p-4">
                  <p className="text-sm font-semibold">
                    در حال ثبت… ({workflow.progress.stepLabel})
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <Loader2 className="size-3.5 animate-spin text-primary" aria-hidden />
                      {workflow.progress.stepLabel}
                    </li>
                    {workflow.createdRecords.map((record, index) => (
                      <li key={`${record.kind}-${record.id}-${index}`} className="flex items-center gap-2">
                        <CheckCircle2 className="size-3.5 text-success" aria-hidden />
                        {record.label} — شناسه {formatCount(record.id)}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Partial-creation report after a failed workflow */}
              {!workflow.isPending && workflow.createdRecords.length > 0 ? (
                <div className="rounded-lg border border-warning/40 bg-warning/10 p-4">
                  <p className="text-xs font-semibold text-warning">
                    ثبت ناقص — رکوردهای ساخته‌شده تا زمان خطا:
                  </p>
                  <ul className="mt-2 space-y-1 text-xs">
                    {workflow.createdRecords.map((record, index) => (
                      <li key={`${record.kind}-${record.id}-${index}`}>
                        {record.label}: شناسه {formatCount(record.id)}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                    بک‌اند امکان حذف ندارد. برای ادامه می‌توانید همان شناسه‌ها را
                    در بخش «انتخاب موجود» وارد کنید و دوباره ذخیره کنید.
                  </p>
                </div>
              ) : null}

              <div className="rounded-lg border bg-card p-4">
                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={workflow.isPending}
                >
                  {workflow.isPending ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                  ) : (
                    <Save className="size-4" aria-hidden />
                  )}
                  {workflow.isPending ? "در حال ثبت…" : "ثبت نهایی قرارداد"}
                </Button>
                <p className="mt-2 text-center text-[11px] text-muted-foreground">
                  پیش از ذخیره، مبالغ و کد ملی‌ها را با قرارداد کاغذی مطابقت دهید.
                </p>
              </div>
            </div>
          </aside>
        </form>
      </FormProvider>
    </>
  );
}

function scrollToFirstError() {
  window.requestAnimationFrame(() => {
    const invalid = document.querySelector<HTMLElement>('[aria-invalid="true"]');
    invalid?.scrollIntoView({ behavior: "smooth", block: "center" });
    invalid?.focus?.();
  });
}
