/**
 * Payment draft model shared between the payments page and the new-contract
 * wizard's payment editor.
 *
 * Important backend mapping decisions:
 * - `Payment.amount` is the single authoritative amount of the record. When
 *   the method is BankTransfer or Check, the backend payload also carries an
 *   `amount` inside the method object; we always store the same value there
 *   to prevent any double counting or divergence.
 * - The backend echoes whatever inner object it receives; the inner `id`
 *   fields are not referenced anywhere, so they are sent as 0.
 * - `paid_at` (when the money actually moved) is kept separate from the
 *   method-specific dates (transfer document date, check due date).
 * - Default status depends on the method: cash is typically collected on the
 *   spot (Completed), while transfers and checks start as Pending.
 */

import type { CreatePayment, PaymentStatus, StagedMethodTag } from "@/types/domain";
import { MAX_SAFE_RIAL } from "@/utils/integer";
import { isValidIban, isValidNationalId, normalizeDigits, normalizeIban } from "@/utils/validation";
import { methodTag } from "@/components/common/domain-badges";
import type { BankTransfer, InstallmentCheck, Payment, PaymentMethod } from "@/types/domain";

export interface PaymentDraft {
  uid: string;
  methodTag: StagedMethodTag;
  /** Digit-only string (RialInput). */
  amount: string;
  status: PaymentStatus;
  paidAt: string | null;
  // BankTransfer specifics
  transferDate: string | null;
  sourceIban: string;
  sourceHolder: string;
  destIban: string;
  destHolder: string;
  // Check specifics
  dueDate: string | null;
  payableTo: string;
  checkNationalId: string;
  // CarExchange specifics
  exchangeCarId: number | null;
}

export function newPaymentDraft(methodTag: StagedMethodTag = "Cash", uid?: string): PaymentDraft {
  return {
    uid: uid ?? crypto.randomUUID(),
    methodTag,
    amount: "",
    status: methodTag === "Cash" ? "Completed" : "Pending",
    paidAt: null,
    transferDate: null,
    sourceIban: "",
    sourceHolder: "",
    destIban: "",
    destHolder: "",
    dueDate: null,
    payableTo: "",
    checkNationalId: "",
    exchangeCarId: null,
  };
}

/** Field-level errors keyed by draft field; empty object = valid. */
export function validatePaymentDraft(draft: PaymentDraft): Record<string, string> {
  const errors: Record<string, string> = {};
  const amount = Number(draft.amount);
  if (!/^\d+$/.test(draft.amount) || !Number.isSafeInteger(amount) || amount <= 0 || amount > MAX_SAFE_RIAL) {
    errors.amount = "مبلغ را به ریال و به‌صورت عدد صحیح وارد کنید";
  }

  if (draft.methodTag === "BankTransfer") {
    if (!draft.transferDate) errors.transferDate = "تاریخ انتقال الزامی است";
    if (!isValidIban(draft.sourceIban)) errors.sourceIban = "شماره شبا مبدأ معتبر نیست";
    if (!draft.sourceHolder.trim()) errors.sourceHolder = "نام صاحب حساب مبدأ الزامی است";
    if (!isValidIban(draft.destIban)) errors.destIban = "شماره شبا مقصد معتبر نیست";
    if (!draft.destHolder.trim()) errors.destHolder = "نام صاحب حساب مقصد الزامی است";
  }

  if (draft.methodTag === "Check") {
    if (!draft.dueDate) errors.dueDate = "تاریخ سررسید الزامی است";
    if (!draft.payableTo.trim()) errors.payableTo = "در وجه الزامی است";
    if (!isValidNationalId(draft.checkNationalId)) errors.checkNationalId = "کد ملی باید ۱۰ رقم معتبر باشد";
  }

  if (draft.methodTag === "CarExchange" && draft.exchangeCarId === null) {
    errors.exchangeCarId = "خودرو معاوضه‌ای را انتخاب کنید";
  }

  return errors;
}

/** Converts a valid draft into the exact CreatePayment payload. */
export function toCreatePayment(draft: PaymentDraft): CreatePayment {
  const amount = Number(draft.amount);
  let method: CreatePayment["method"];
  if (draft.methodTag === "Cash") {
    method = "Cash";
  } else if (draft.methodTag === "BankTransfer") {
    method = {
      BankTransfer: {
        id: 0,
        source_iban: normalizeIban(draft.sourceIban),
        source_account_holder_name: draft.sourceHolder.trim(),
        destination_iban: normalizeIban(draft.destIban),
        destination_account_holder_name: draft.destHolder.trim(),
        amount,
        date: draft.transferDate as string,
      },
    };
  } else if (draft.methodTag === "Check") {
    method = {
      Check: {
        id: 0,
        amount,
        payable_to: draft.payableTo.trim(),
        national_id: normalizeDigits(draft.checkNationalId),
        due_date: draft.dueDate as string,
      },
    };
  } else {
    method = { CarExchange: { car_id: draft.exchangeCarId as number } };
  }
  return {
    amount,
    method,
    paid_at: draft.paidAt,
    status: draft.status,
  };
}

/** Rebuilds a draft from an existing backend payment (for editing in-session). */
export function fromPayment(payment: Payment): PaymentDraft {
  const tag = methodTag(payment.method);
  const draft = newPaymentDraft(tag, crypto.randomUUID());
  draft.amount = String(payment.amount);
  draft.status = payment.status;
  draft.paidAt = payment.paid_at;
  if (tag === "BankTransfer") {
    const t = (payment.method as Extract<PaymentMethod, { BankTransfer: BankTransfer }>).BankTransfer;
    draft.transferDate = t.date;
    draft.sourceIban = t.source_iban;
    draft.sourceHolder = t.source_account_holder_name;
    draft.destIban = t.destination_iban;
    draft.destHolder = t.destination_account_holder_name;
  }
  if (tag === "Check") {
    const c = (payment.method as Extract<PaymentMethod, { Check: InstallmentCheck }>).Check;
    draft.dueDate = c.due_date;
    draft.payableTo = c.payable_to;
    draft.checkNationalId = c.national_id;
  }
  if (tag === "CarExchange") {
    draft.exchangeCarId = (payment.method as Extract<PaymentMethod, { CarExchange: { car_id: number } }>).CarExchange.car_id;
  }
  return draft;
}
