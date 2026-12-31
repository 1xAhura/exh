import { ArrowLeft, ArrowRight, CheckCircle2, CircleDashed, Link2, Plus, Trash2, Pencil } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DOCUMENT_ITEM_LABELS, DOCUMENT_ITEM_ORDER, methodIcon, METHOD_LABELS, BANK_TRANSFER_TYPE_LABELS, PaymentStateBadge } from "@/components/common/domain-badges";
import { CarSummaryCard, PersonSummaryCard } from "@/components/common/summary-cards";
import { Identifier, MoneyText } from "@/components/common/value-text";
import { JalaliDatePicker, TimeInput } from "@/components/ui/date-picker";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { RialInput } from "@/components/ui/rial-input";
import { Spinner } from "@/components/ui/spinner";
import { CarPicker, PersonPicker } from "./pickers";
import { computeTotals } from "./contract-financials";
import { PaymentDraftDialog } from "@/features/payments/payment-draft-dialog";
import { draftMethod, draftPaidAt, fromPayment, toCreatePayment, type PaymentDraft } from "@/features/payments/payment-draft";
import { addContractPayment, getPaymentDetail } from "@/services/tauri/payments.service";
import { useCar, useCars, useUpdateCarInventoryStatus, useUpdateCarOwnership } from "@/hooks/use-cars";
import { usePeople, usePerson } from "@/hooks/use-people";
import { useContracts, useCreateContract } from "@/hooks/use-contracts";
import { usePayments } from "@/hooks/use-payments";
import { useSessionStore } from "@/stores/session-store";
import { toastError, toastSuccess } from "@/stores/toast-store";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-client";
import { formatRial, toPersianDigits } from "@/utils/format";
import { normalizeDecimal } from "@/utils/validation";
import { paymentState } from "@/utils/payment-state";
import { sumAmounts } from "@/utils/integer";
import { cn } from "@/utils/cn";
import type { ContractStatus, CreateContract, DocumentItems, Payment, StagedMethodTag } from "@/types/domain";

const STEPS = ["طرفین قرارداد", "خودرو و زمان", "مالی و پرداخت‌ها", "بازبینی و ثبت"] as const;

interface StagedPayment {
  draft: PaymentDraft;
  /** Assigned by the backend on a previous submit attempt (retry-safe). */
  backendId?: number;
}

/**
 * Contract creation wizard: four focused steps instead of one long form.
 * On submit the contract is created first (create_contract), then every
 * staged payment is created already attached to it (add_contract_payment) —
 * a payment never exists without a contract. Payments already registered
 * elsewhere (attachable orphans) ride along in the create_contract payload.
 * Ids recorded in previous submit attempts are reused so retries never
 * duplicate a payment or the contract.
 * Right after create_contract, the traded car is classified (Owned vs
 * Consigned per the ownership toggle) and marked Sold, and each CarExchange
 * trade-in follows the same classification — unless it is already a
 * dealership-owned asset, in which case it is only marked Sold (never
 * re-classified or duplicated) — via the dedicated car update commands.
 */
export function NewContractPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // Navigation happens in submit() after the car side effects complete —
  // not in the mutation's onSuccess — so the sold car is fully updated first.
  const createContract = useCreateContract();
  const addPayment = useSessionStore((s) => s.addPayment);
  /** Car side effects of a sale: classify the vehicle and mark it sold. */
  const updateCarOwnershipM = useUpdateCarOwnership();
  const updateCarStatusM = useUpdateCarInventoryStatus();

  const [step, setStep] = useState(0);
  const [buyerId, setBuyerId] = useState<number | null>(null);
  const [sellerId, setSellerId] = useState<number | null>(null);
  const [carId, setCarId] = useState<number | null>(null);
  /** Seven handover items (Rust Documents flags) selected for delivery; all false until picked. */
  const [handover, setHandover] = useState<DocumentItems>({
    vehicle_registration_document: false,
    manufacturer_certificate: false,
    vehicle_identification_card: false,
    fuel_card: false,
    spare_key: false,
    technical_inspection_certificate: false,
    vehicle_insurance_document: false,
  });
  const [date, setDate] = useState<string | null>(null);
  const [deliveryDate, setDeliveryDate] = useState<string | null>(null);
  const [deliveryTime, setDeliveryTime] = useState<string | null>(null);
  const [price, setPrice] = useState("");
  const [commission, setCommission] = useState("");
  const [withdrawalPenalty, setWithdrawalPenalty] = useState("");
  const [deadlineDays, setDeadlineDays] = useState("");
  const [status, setStatus] = useState<ContractStatus>("Unpaid");
  const [staged, setStaged] = useState<StagedPayment[]>([]);
  const [draftOpen, setDraftOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [stepError, setStepError] = useState<string | null>(null);
  /** Maps staged payment uid -> backend id across submit retries. */
  const createdIdsRef = useRef<Map<string, number>>(new Map());
  /** Contract id created by this wizard instance (null until create_contract succeeds). */
  const createdContractIdRef = useRef<number | null>(null);

  /** Backend directories for the pickers (list_people / list_cars). */
  usePeople();
  const { data: carSummaries } = useCars();
  /** Contract summaries — their ids give the id the next contract will get
   * (backend create_contract uses max(id) + 1), which is also the id of the
   * Documents payload, since update_documents addresses contracts by it. */
  const { data: contractSummaries } = useContracts();
  const nextContractId = useMemo(
    () => (contractSummaries ?? []).reduce((max, c) => Math.max(max, c.id), 0) + 1,
    [contractSummaries],
  );
  /** Payments available for attaching (list_payments). */
  const { data: allPayments, isPending: paymentsPending } = usePayments();
  /** Full records for the review step, fetched fresh by id (get_person/get_car). */
  const { data: buyerRecord } = usePerson(buyerId && buyerId > 0 ? buyerId : null);
  const { data: sellerRecord } = usePerson(sellerId && sellerId > 0 ? sellerId : null);
  const { data: carRecord } = useCar(carId && carId > 0 ? carId : null);
  /** Contract-time classification of the traded vehicle: checked → Owned
   * (dealership asset), unchecked → Consigned. Defaults to unchecked — the
   * user checks it explicitly for a dealership-owned vehicle. Trade-in
   * vehicles received as payment follow the same classification, except
   * vehicles that are already dealership-owned assets — those are only
   * marked Sold, never re-added. */
  const [carOwned, setCarOwned] = useState(false);

  const buyer = buyerId && buyerId > 0 ? buyerRecord : undefined;
  const seller = sellerId && sellerId > 0 ? sellerRecord : undefined;
  const car = carId && carId > 0 ? carRecord : undefined;

  const totals = useMemo(() => {
    const priceValue = price === "" ? 0 : Number(price);
    const safePrice = Number.isSafeInteger(priceValue) && priceValue > 0 ? priceValue : 0;
    // Staged drafts get the same collection semantics as backend payments.
    const pseudo = staged.map((s) => ({
      amount: Number(s.draft.amount),
      method: draftMethod(s.draft),
      paid_at: draftPaidAt(s.draft),
    }));
    const committed = sumAmounts(pseudo.filter((p) => paymentState(p) !== "cancelled").map((p) => p.amount));
    const collected = sumAmounts(pseudo.filter((p) => paymentState(p) === "collected").map((p) => p.amount));
    const pending = sumAmounts(pseudo.filter((p) => paymentState(p) === "pending").map((p) => p.amount));
    const remaining = safePrice === 0 ? 0 : computeTotals(safePrice, pseudo).remaining;
    return { priceValue: safePrice, committed, collected, pending, remaining, overpaid: remaining < 0 };
  }, [price, staged]);

  function validateStep(index: number): string | null {
    if (index === 0) {
      if (!sellerId || sellerId < 1) return "فروشنده را از فهرست انتخاب، با شناسه بازیابی یا جدید ثبت کنید.";
      if (!buyerId || buyerId < 1) return "خریدار را از فهرست انتخاب، با شناسه بازیابی یا جدید ثبت کنید.";
      if (buyerId === sellerId) return "خریدار و فروشنده نمی‌توانند یک شخص باشند.";
    }
    if (index === 1) {
      if (!carId || carId < 1) return "خودروی مورد معامله را از فهرست انتخاب، با شناسه بازیابی یا جدید ثبت کنید.";
      if (!date) return "تاریخ قرارداد را انتخاب کنید.";
    }
    if (index === 2) {
      const priceValue = Number(price);
      if (price === "" || !Number.isSafeInteger(priceValue) || priceValue <= 0) {
        return "مبلغ کل قرارداد را به ریال و به‌صورت عدد صحیح وارد کنید.";
      }
      if (commission.trim() !== "") {
        const normalized = normalizeDecimal(commission);
        if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
          return "درصد کمیسیون باید عددی بین ۰ و ۱۰۰ با حداکثر دو رقم اعشار باشد.";
        }
        const percent = Number(normalized);
        if (!(percent > 0 && percent <= 100)) {
          return "درصد کمیسیون باید عددی بزرگ‌تر از صفر و حداکثر ۱۰۰ باشد.";
        }
      }
    }
    return null;
  }

  function goNext() {
    const error = validateStep(step);
    setStepError(error);
    if (error) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function goBack() {
    setStepError(null);
    setStep((s) => Math.max(s - 1, 0));
  }

  function jumpTo(index: number) {
    // Only allow going back to completed steps.
    if (index < step) {
      setStepError(null);
      setStep(index);
    }
  }

  async function submit() {
    if (createContract.isPending) return;
    // Step 3 validation once more (user might reach step 4 then edit nothing).
    for (let i = 0; i < 3; i++) {
      const error = validateStep(i);
      if (error) {
        setStepError(error);
        setStep(i);
        return;
      }
    }
    setStepError(null);
    try {
      // 1) Create the contract first — payments only exist attached to a
      //    contract, so nothing is registered before it. Payments already
      //    registered elsewhere (attachable orphans) ride along in the
      //    create_contract payload; their ids never go through creation.
      //    On a retry after a later step failed, this step is skipped so the
      //    contract is never duplicated.
      let contractId = createdContractIdRef.current;
      if (contractId === null) {
        const attachedIds = staged
          .map((item) => item.backendId)
          .filter((id): id is number => id !== undefined);
        const payload: CreateContract = {
          buyer_id: buyerId as number,
          seller_id: sellerId as number,
          car_id: carId as number,
          date: date as string,
          price: Number(price),
          commission_percent:
            commission.trim() === "" ? null : Number(normalizeDecimal(commission)),
          payments: attachedIds,
          status,
          delivery_date: deliveryDate,
          delivery_time: deliveryTime,
          withdrawal_penalty: withdrawalPenalty === "" ? null : Number(withdrawalPenalty),
          document_transfer_deadline_days: deadlineDays === "" ? null : Number(deadlineDays),
          documents: { id: nextContractId, ...handover },
        };
        contractId = await createContract.mutateAsync(payload);
        createdContractIdRef.current = contractId;
      }

      // 2) Create each staged payment already attached to the contract
      //    (add_contract_payment). Ids recorded on previous attempts are
      //    reused so retries never duplicate a payment.
      for (const item of staged) {
        if (item.backendId !== undefined) continue;
        if (createdIdsRef.current.has(item.draft.uid)) continue;
        const payment = toCreatePayment(item.draft);
        const id = await addContractPayment(contractId, payment);
        createdIdsRef.current.set(item.draft.uid, id);
        addPayment({ id, ...payment });
      }

      // The payments were created after create_contract's own cache
      // invalidation ran, so refresh the payments list and this contract
      // once more — every page, including the one navigated to, shows the
      // final state immediately.
      queryClient.invalidateQueries({ queryKey: queryKeys.payments });
      queryClient.invalidateQueries({ queryKey: queryKeys.contract(contractId) });

      // 3) Classify the vehicle (Owned vs Consigned) and mark it sold —
      //    create_contract does not touch the car record, so the dedicated
      //    car commands run right after it. Every mutation invalidates the
      //    car queries, so all pages reflect the new state immediately.
      try {
        await updateCarOwnershipM.mutateAsync({
          id: carId as number,
          carOwnership: carOwned ? "Owned" : "Consigned",
        });
        await updateCarStatusM.mutateAsync({ id: carId as number, inventoryStatus: "Sold" });
        // Trade-ins: a vehicle received as payment (CarExchange) follows the
        // classification of the vehicle being sold. A trade-in that is
        // already a dealership-owned asset is never re-classified (no
        // duplicate asset) — it is only marked Sold instead.
        const ownedIds = new Set(
          (carSummaries ?? []).filter((c) => c.ownership === "Owned").map((c) => c.id),
        );
        for (const item of staged) {
          if (item.draft.methodTag === "CarExchange" && item.draft.exchangeCarId !== null) {
            if (ownedIds.has(item.draft.exchangeCarId)) {
              // Already part of the dealership's assets — update the existing
              // record's inventory status rather than re-adding it.
              await updateCarStatusM.mutateAsync({
                id: item.draft.exchangeCarId,
                inventoryStatus: "Sold",
              });
            } else {
              await updateCarOwnershipM.mutateAsync({
                id: item.draft.exchangeCarId,
                carOwnership: carOwned ? "Owned" : "Consigned",
              });
            }
          }
        }
      } catch {
        // The car mutations surface their own error toasts; the contract
        // itself is stored, so continue to its detail page.
      }
      navigate(`/contracts/${contractId}`);
    } catch (error) {
      toastError("ثبت قرارداد ناموفق بود", (error as Error).message);
    }
  }

  function addDraft(draft: PaymentDraft) {
    setStaged((prev) => {
      if (editingIndex !== null) {
        const next = [...prev];
        next[editingIndex] = { draft, backendId: next[editingIndex].backendId };
        return next;
      }
      return [...prev, { draft }];
    });
    setEditingIndex(null);
  }

  /**
   * Display-only preview of the commission amount, mirroring the backend's
   * exact integer math (round half-up at the rial level). The authoritative
   * number is always the one computed by get_contract_profit.
   */
  const commissionPreview = useMemo(() => {
    const priceValue = Number(price);
    if (!/^\d+$/.test(price) || !Number.isSafeInteger(priceValue) || priceValue <= 0) return null;
    if (commission.trim() === "") return null;
    const percent = Number(normalizeDecimal(commission));
    if (!Number.isFinite(percent) || percent <= 0) return null;
    const bps = Math.round(percent * 100);
    return Math.floor((priceValue * bps + 5_000) / 10_000);
  }, [price, commission]);

  /** Persian labels of the selected handover items, in display order. */
  const selectedHandoverLabels = DOCUMENT_ITEM_ORDER.filter((key) => handover[key]).map(
    (key) => DOCUMENT_ITEM_LABELS[key],
  );

  /** Payments awaiting collection, not staged yet — attach candidates from list_payments. */
  const attachable = useMemo(() => {
    if (!allPayments) return [];
    const stagedIds = new Set(staged.map((s) => s.backendId).filter((x): x is number => x !== undefined));
    return allPayments
      .filter((p) => paymentState(p) === "pending" && !stagedIds.has(p.id))
      .sort((a, b) => b.id - a.id);
  }, [allPayments, staged]);

  /**
   * Attaches an already-registered payment (e.g. a legacy record created
   * before contract-bound registration): its id rides along in the
   * create_contract payments list, never created a second time. Attachment
   * is verified through get_payment_detail so a payment bound to another
   * contract is rejected.
   */
  async function attachExisting(payment: Payment) {
    try {
      const detail = await getPaymentDetail(payment.id);
      if (detail.contract_summary) {
        toastError("این پرداخت به قرارداد دیگری متصل است", `شناسه قرارداد: ${detail.contract_summary.id}`);
        return;
      }
      setStaged((prev) => [...prev, { draft: fromPayment(payment), backendId: payment.id }]);
      toastSuccess("پرداخت ثبت‌شده به قرارداد افزوده شد", `شناسه پرداخت: ${payment.id}`);
    } catch (e) {
      toastError("بررسی وضعیت پرداخت ناموفق بود", (e as Error).message);
    }
  }

  const submitting =
    createContract.isPending || updateCarOwnershipM.isPending || updateCarStatusM.isPending;

  return (
    <>
      <PageHeader
        title="ثبت قرارداد جدید"
        description="قرارداد در چهار گام ثبت می‌شود؛ قرارداد ابتدا در هسته برنامه ثبت و پرداخت‌های مرحله مالی به‌صورت متصل به همان قرارداد ذخیره می‌شوند."
        actions={<Button variant="secondary" onClick={() => navigate("/contracts")}>بازگشت به فهرست</Button>}
      />

      {/* Stepper */}
      <div className="mb-5 flex items-center gap-1 rounded-xl border border-line bg-surface p-1.5">
        {STEPS.map((label, index) => {
          const isCurrent = index === step;
          const isDone = index < step;
          return (
            <button
              key={label}
              onClick={() => jumpTo(index)}
              disabled={submitting}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-lg px-2 py-2 text-[12.5px] font-medium transition-colors",
                isCurrent && "bg-brand-soft text-brand-on-soft",
                !isCurrent && isDone && "text-success hover:bg-surface-2 cursor-pointer",
                !isCurrent && !isDone && "text-ink-3 hover:bg-surface-2",
              )}
            >
              {isDone ? <CheckCircle2 size={15} /> : <CircleDashed size={15} className={isCurrent ? "text-brand" : ""} />}
              <span className="hidden md:inline">{label}</span>
              <span className="md:hidden">{toPersianDigits(index + 1)}</span>
            </button>
          );
        })}
      </div>

      {stepError && (
        <div className="mb-4 rounded-lg border border-danger-soft bg-danger-soft px-4 py-2.5 text-[13px] text-danger">
          {stepError}
        </div>
      )}

      {/* Step 1: parties */}
      {step === 0 && (
        <div className="grid gap-4 lg:grid-cols-2">
          <PersonPicker
            label="فروشنده"
            selectedId={sellerId}
            onSelect={(id) => { setSellerId(id); setStepError(null); }}
          />
          <PersonPicker
            label="خریدار"
            selectedId={buyerId}
            onSelect={(id) => { setBuyerId(id); setStepError(null); }}
          />
        </div>
      )}

      {/* Step 2: vehicle + timing */}
      {step === 1 && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-4">
            <CarPicker
            label="خودروی مورد معامله"
            selectedId={carId}
            onSelect={(id) => { setCarId(id); setStepError(null); }}
          />
            <Card>
              <CardHeader><CardTitle>مالکیت خودرو</CardTitle></CardHeader>
              <CardBody>
                <p className="mb-2.5 text-xs leading-5 text-ink-3">
                  اگر خودرو متعلق به نمایشگاه است، آن را به‌عنوان دارایی نمایشگاه ثبت کنید. خودروهای امانی صرفاً برای فروش در نمایشگاه قرار دارند و جزو دارایی‌های آن محسوب نمی‌شوند.
                </p>
                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-[13px] font-medium transition-colors",
                    carOwned ? "border-brand bg-brand-soft text-brand-on-soft" : "border-line text-ink-2 hover:border-ink-3/50",
                  )}
                >
                  <input
                    type="checkbox"
                    className="accent-brand"
                    checked={carOwned}
                    onChange={() => setCarOwned((v) => !v)}
                  />
                  این خودرو متعلق به نمایشگاه است
                </label>
              </CardBody>
            </Card>
            <Card>
              <CardHeader><CardTitle>مدارک تحویلی</CardTitle></CardHeader>
              <CardBody>
                <p className="mb-2.5 text-xs leading-5 text-ink-3">
                  مواردی که فروشنده هنگام معامله به خریدار می‌سپارد را انتخاب کنید؛ وضعیت هر مدرک بعداً از صفحه قرارداد قابل تغییر است.
                </p>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {DOCUMENT_ITEM_ORDER.map((key) => (
                    <label
                      key={key}
                      className={cn(
                        "flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-[13px] font-medium transition-colors",
                        handover[key]
                          ? "border-brand bg-brand-soft text-brand-on-soft"
                          : "border-line text-ink-2 hover:border-ink-3/50",
                      )}
                    >
                      <input
                        type="checkbox"
                        className="accent-brand"
                        checked={handover[key]}
                        onChange={() => setHandover((prev) => ({ ...prev, [key]: !prev[key] }))}
                      />
                      {DOCUMENT_ITEM_LABELS[key]}
                    </label>
                  ))}
                </div>
              </CardBody>
            </Card>
          </div>
          <Card>
            <CardHeader><CardTitle>زمان‌بندی</CardTitle></CardHeader>
            <CardBody className="space-y-4">
              <Field label="تاریخ قرارداد" required error={undefined} hint="تاریخ تنظیم این قرارداد">
                <JalaliDatePicker
                  value={date}
                  onChange={(iso) => { setDate(iso); setStepError(null); }}
                  clearable={false}
                />
              </Field>
              <Field label="تاریخ تحویل خودرو (اختیاری)" hint="در صورت توافق، تاریخ تحویل">
                <JalaliDatePicker value={deliveryDate} onChange={setDeliveryDate} />
              </Field>
              <Field label="ساعت تحویل (اختیاری)">
                <TimeInput value={deliveryTime} onChange={setDeliveryTime} />
              </Field>
            </CardBody>
          </Card>
        </div>
      )}

      {/* Step 3: money */}
      {step === 2 && (
        <div className="grid gap-4 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-3">
            <Card>
              <CardHeader><CardTitle>مبالغ قرارداد</CardTitle></CardHeader>
              <CardBody className="space-y-4">
                <Field label="مبلغ کل توافق‌شده" required hint={price ? formatRial(Number(price)) : "به ریال"}>
                  <RialInput value={price} onChange={setPrice} placeholder="مثلاً ۲٬۵۰۰٬۰۰۰٬۰۰۰" />
                </Field>
                <Field
                  label="درصد کمیسیون نمایشگاه (اختیاری)"
                  hint={
                    commissionPreview !== null
                      ? `مبلغ کمیسیون: ${formatRial(commissionPreview)} (گرد شده به ریال)`
                      : "درصدی از مبلغ کل قرارداد؛ مثلاً ۰٫۵ برای نیم درصد"
                  }
                >
                  <Input
                    dir="ltr"
                    className="text-end"
                    inputMode="decimal"
                    placeholder="مثلاً ۰٫۵"
                    value={commission}
                    onChange={(e) => setCommission(e.target.value)}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="جریمه انصراف (اختیاری)" hint={withdrawalPenalty ? formatRial(Number(withdrawalPenalty)) : "در صورت توافق، به ریال"}>
                    <RialInput value={withdrawalPenalty} onChange={setWithdrawalPenalty} />
                  </Field>
                  <Field label="مهلت مراجعه به دفترخانه (اختیاری)" hint="تعداد روز">
                    <Input
                      dir="ltr"
                      className="text-end"
                      inputMode="numeric"
                      placeholder="مثلاً ۱۰"
                      value={deadlineDays}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, "").slice(0, 4);
                        setDeadlineDays(raw);
                      }}
                    />
                  </Field>
                </div>
                <Field label="وضعیت قرارداد هنگام ثبت" required>
                  <div className="grid grid-cols-2 gap-2">
                    {([
                      { value: "Unpaid" as ContractStatus, label: "تسویه‌نشده" },
                      { value: "Paid" as ContractStatus, label: "تسویه‌شده" },
                    ]).map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setStatus(option.value)}
                        className={cn(
                          "rounded-lg border px-3 py-2 text-[13px] font-medium transition-colors",
                          status === option.value
                            ? "border-brand bg-brand-soft text-brand-on-soft"
                            : "border-line text-ink-2 hover:border-ink-3/50",
                        )}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1.5 text-xs text-ink-3">
                    وضعیت را می‌توانید بعداً از صفحه قرارداد تغییر دهید؛ اگر همه مبالغ هنگام ثبت پرداخت شده‌اند «تسویه‌شده» را انتخاب کنید.
                  </p>
                </Field>
              </CardBody>
            </Card>
          </div>

          <div className="space-y-4 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>پرداخت‌های قرارداد</CardTitle>
                <Button
                  size="sm"
                  variant="soft"
                  onClick={() => { setEditingIndex(null); setDraftOpen(true); }}
                >
                  <Plus size={14} />
                  افزودن پرداخت
                </Button>
              </CardHeader>
              <CardBody className="space-y-2">
                {staged.length === 0 && (
                  <p className="rounded-lg bg-surface-2 px-3 py-3 text-xs leading-6 text-ink-3">
                    هنوز پرداختی ثبت نشده است. می‌توانید پیش‌پرداخت نقدی، چک‌های اقساطی یا معاوضه را این‌جا اضافه کنید؛
                    همچنین می‌توانید قرارداد را بدون پرداخت ثبت و پرداخت‌ها را بعداً از بخش «پرداخت‌ها» ثبت کنید.
                  </p>
                )}
                {staged.map((item, index) => {
                  const Icon = methodIcon(item.draft.methodTag as StagedMethodTag);
                  const methodLabel =
                    METHOD_LABELS[item.draft.methodTag as StagedMethodTag] +
                    (item.draft.methodTag === "BankTransfer"
                      ? ` (${BANK_TRANSFER_TYPE_LABELS[item.draft.bankType]})`
                      : "");
                  return (
                    <div key={item.draft.uid} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2.5">
                      <Icon size={16} className="shrink-0 text-ink-3" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-medium text-ink">
                          {methodLabel}
                          {item.backendId !== undefined && <span className="ms-1.5 text-xs font-normal text-success">ثبت‌شده</span>}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-3"><MoneyText amount={Number(item.draft.amount)} /></p>
                      </div>
                      <PaymentStateBadge payment={{ method: draftMethod(item.draft), paid_at: draftPaidAt(item.draft) }} />
                      <div className="flex items-center">
                        <button
                          onClick={() => { setEditingIndex(index); setDraftOpen(true); }}
                          className="rounded-md p-1.5 text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink"
                          aria-label="ویرایش پرداخت"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => setStaged((prev) => prev.filter((_, i) => i !== index))}
                          className="rounded-md p-1.5 text-ink-3 transition-colors hover:bg-danger-soft hover:text-danger"
                          aria-label="حذف پرداخت"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {staged.length > 0 && (
                  <div className="mt-3 space-y-1.5 rounded-lg bg-surface-2 px-3.5 py-3 text-[13px]">
                    <div className="flex justify-between"><span className="text-ink-3">قیمت کل قرارداد</span><span className="font-medium text-ink">{price ? formatRial(Number(price)) : "—"}</span></div>
                    <div className="flex justify-between"><span className="text-ink-3">جمع پرداخت‌های ثبت‌شده</span><span className="font-medium text-ink">{formatRial(totals.committed)}</span></div>
                    <div className="flex justify-between"><span className="text-ink-3">مانده باقیمانده</span>
                      <span className={cn("font-bold", totals.overpaid ? "text-warning" : "text-ink")}>
                        {totals.priceValue === 0 ? "—" : formatRial(totals.remaining)}
                      </span>
                    </div>
                    {totals.overpaid && totals.priceValue > 0 && (
                      <p className="text-xs text-warning">جمع پرداخت‌ها از مبلغ کل بیشتر است؛ «مانده» منفی محاسبه شده است.</p>
                    )}
                  </div>
                )}

                {/* Attach an existing pending payment (list_payments + get_payment_detail). */}
                <div className="mt-3 rounded-lg border border-line px-3.5 py-3">
                  <p className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                    <Link2 size={14} className="text-ink-3" />
                    اتصال پرداخت ثبت‌شده
                  </p>
                  <p className="mt-1 text-xs leading-5 text-ink-3">
                    پرداخت‌های در انتظار وصول که قبلاً در هسته برنامه ثبت شده‌اند و به قرارداد دیگری متصل نیستند، بدون ثبت مجدد به این قرارداد افزوده می‌شوند.
                  </p>
                  {paymentsPending ? (
                    <div className="mt-2 flex items-center justify-center gap-2 rounded-md bg-surface-2 px-3 py-2.5 text-xs text-ink-3">
                      <Spinner size={13} />
                      در حال دریافت فهرست پرداخت‌ها…
                    </div>
                  ) : attachable.length === 0 ? (
                    <p className="mt-2 rounded-md bg-surface-2 px-3 py-2.5 text-xs text-ink-3">
                      پرداخت در انتظار وصولی برای اتصال وجود ندارد؛ پرداخت جدیدی با «افزودن پرداخت» ثبت کنید.
                    </p>
                  ) : (
                    <div className="mt-2 space-y-1.5">
                      {attachable.map((payment) => (
                        <div key={payment.id} className="flex items-center gap-2 rounded-md border border-line px-3 py-2">
                          <span className="min-w-0 flex-1 text-[13px] text-ink-2">
                            شناسه <Identifier value={payment.id} /> — <MoneyText amount={payment.amount} />
                          </span>
                          <Button variant="soft" size="sm" onClick={() => attachExisting(payment)}>
                            اتصال
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      )}

      {/* Step 4: review + submit */}
      {step === 3 && (
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>بازبینی قرارداد</CardTitle></CardHeader>
            <CardBody className="grid gap-4 md:grid-cols-3">
              {seller ? <div className="space-y-1.5"><p className="text-xs font-medium text-ink-3">فروشنده</p><PersonSummaryCard person={seller} /></div>
                : sellerId ? <div className="space-y-1.5"><p className="text-xs font-medium text-ink-3">فروشنده</p><div className="flex justify-center py-4"><Spinner size={18} /></div></div>
                : <p className="text-[13px] text-danger">فروشنده انتخاب نشده است.</p>}
              {buyer ? <div className="space-y-1.5"><p className="text-xs font-medium text-ink-3">خریدار</p><PersonSummaryCard person={buyer} /></div>
                : buyerId ? <div className="space-y-1.5"><p className="text-xs font-medium text-ink-3">خریدار</p><div className="flex justify-center py-4"><Spinner size={18} /></div></div>
                : <p className="text-[13px] text-danger">خریدار انتخاب نشده است.</p>}
              {car ? <div className="space-y-1.5"><p className="text-xs font-medium text-ink-3">خودرو</p><CarSummaryCard car={car} /></div>
                : carId ? <div className="space-y-1.5"><p className="text-xs font-medium text-ink-3">خودرو</p><div className="flex justify-center py-4"><Spinner size={18} /></div></div>
                : <p className="text-[13px] text-danger">خودرو انتخاب نشده است.</p>}
            </CardBody>
          </Card>

          <Card>
            <CardBody className="grid gap-3 text-[13px] sm:grid-cols-2">
              <Row label="تاریخ قرارداد" value={date ? toPersianDigits(date) : "—"} />
              <Row label="مدارک تحویلی" value={selectedHandoverLabels.length > 0 ? selectedHandoverLabels.join("، ") : "هیچ‌کدام"} />
              <Row label="مالکیت خودرو" value={carOwned ? "دارایی نمایشگاه" : "امانی"} />
              <Row label="مبلغ کل" value={<MoneyText amount={totals.priceValue || null} className="font-medium text-ink" />} />
              <Row label="جمع پرداخت‌ها" value={formatRial(totals.committed)} />
              <Row label="مانده باقیمانده" value={formatRial(totals.remaining)} />
              <Row label="جریمه انصراف" value={withdrawalPenalty === "" ? "تعیین نشده" : formatRial(Number(withdrawalPenalty))} />
              <Row label="مهلت دفترخانه" value={deadlineDays === "" ? "تعیین نشده" : `${toPersianDigits(deadlineDays)} روز`} />
              <Row label="تاریخ تحویل" value={deliveryDate ? toPersianDigits(deliveryDate) : "تعیین نشده"} />
              <Row label="ساعت تحویل" value={deliveryTime ? toPersianDigits(deliveryTime.slice(0, 5)) : "تعیین نشده"} />
              <Row label="وضعیت هنگام ثبت" value={status === "Paid" ? "تسویه‌شده" : "تسویه‌نشده"} />
            </CardBody>
          </Card>

          <p className="text-xs leading-6 text-ink-3">
            با ثبت، ابتدا {toPersianDigits(staged.length)} پرداخت مرحله بالا در هسته برنامه ثبت و سپس قرارداد با شناسه
            آن‌ها ایجاد می‌شود؛ مالکیت خودرو بر اساس انتخاب شما به‌روزرسانی و وضعیت موجودی آن «فروخته‌شده» می‌شود.
          </p>
        </div>
      )}

      {/* Navigation */}
      <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
        <Button variant="secondary" onClick={goBack} disabled={step === 0 || submitting}>
          <ArrowRight size={15} />
          قبلی
        </Button>
        {step < STEPS.length - 1 ? (
          <Button onClick={goNext} disabled={submitting}>
            بعدی
            <ArrowLeft size={15} />
          </Button>
        ) : (
          <Button onClick={submit} loading={submitting} disabled={submitting}>
            ثبت قرارداد
          </Button>
        )}
      </div>

      <PaymentDraftDialog
        open={draftOpen}
        onOpenChange={(open) => { setDraftOpen(open); if (!open) setEditingIndex(null); }}
        title={editingIndex !== null ? "ویرایش پرداخت" : "افزودن پرداخت"}
        submitLabel={editingIndex !== null ? "ذخیره تغییرات" : "افزودن"}
        initial={editingIndex !== null ? staged[editingIndex]?.draft : undefined}
        onSubmit={addDraft}
      />

      {submitting && (
        <div className="fixed inset-x-0 bottom-6 flex justify-center">
          <div className="flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-[13px] text-ink-2 shadow-pop">
            <Spinner size={14} />
            در حال ثبت پرداخت‌ها و قرارداد…
          </div>
        </div>
      )}
    </>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line pb-2 last:border-b-0">
      <span className="shrink-0 text-ink-3">{label}</span>
      <span className="text-end text-ink">{value}</span>
    </div>
  );
}
