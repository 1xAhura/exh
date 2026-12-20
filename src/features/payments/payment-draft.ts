/**
 * Payment draft model shared between the payments page and the new-contract
 * wizard's payment editor.
 *
 * Important backend mapping decisions:
 * - `Payment.amount` is the single authoritative amount of the record. When
 *   the method is a bank transfer or a check, the backend payload also
 *   carries an `amount` inside the method object; we always store the same
 *   value there to prevent any double counting or divergence.
 * - The backend has no "Cash" method: plain money movement is a
 *   BankTransfer, in one of two sub-types — IbanToIban (شبا) or CardToCard
 *   (کارت به کارت) — labelled «نقدی» in the UI.
 * - Dates are handled per method, exactly as the product rules require:
 *   cash («نقدی») asks only for تاریخ انتقال — the day the bank transfer
 *   actually took place — and there is no separate تاریخ وصول field (paid_at
 *   follows the transfer date); checks ask only for تاریخ سررسید, which maps
 *   to `due_date` inside BankCheck, and their `paid_at` stays null;
 *   car exchanges carry no date field and are dated the registration day.
 * - Only checks carry a status (inside BankCheck); the draft keeps a
 *   `status` field that is used exclusively for the Check method. The
 *   optional check number maps to `check_number` (null when left empty).
 */

import type {
  BankTransferTag,
  CreatePayment,
  Payment,
  PaymentMethod,
  PaymentStatus,
  StagedMethodTag,
} from "@/types/domain";
import { MAX_SAFE_RIAL } from "@/utils/integer";
import { todayISO } from "@/utils/jalali";
import {
  isValidCardNumber,
  isValidIban,
  isValidNationalId,
  normalizeCardNumber,
  normalizeDigits,
  normalizeIban,
} from "@/utils/validation";

export interface PaymentDraft {
  uid: string;
  methodTag: StagedMethodTag;
  /** Bank-transfer sub-type — only meaningful when methodTag is BankTransfer. */
  bankType: BankTransferTag;
  /** Digit-only string (RialInput). */
  amount: string;
  // BankTransfer («نقدی») specifics — the transfer date is user-entered
  /** IBAN (for شبا) or 16-digit card number (for کارت به کارت). */
  sourceAccount: string;
  sourceHolder: string;
  destAccount: string;
  destHolder: string;
  /** تاریخ انتقال — when the bank transfer actually took place. */
  transferDate: string | null;
  // Check specifics — the only method with a status and a date
  status: PaymentStatus;
  dueDate: string | null;
  payableTo: string;
  checkNationalId: string;
  /** شماره چک — optional; empty string means the backend gets null. */
  checkNumber: string;
  // CarExchange specifics
  exchangeCarId: number | null;
}

export function newPaymentDraft(methodTag: StagedMethodTag = "BankTransfer", uid?: string): PaymentDraft {
  return {
    uid: uid ?? crypto.randomUUID(),
    methodTag,
    bankType: "CardToCard",
    amount: "",
    sourceAccount: "",
    sourceHolder: "",
    destAccount: "",
    destHolder: "",
    transferDate: null,
    status: "Pending",
    dueDate: null,
    payableTo: "",
    checkNationalId: "",
    checkNumber: "",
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
    if (draft.bankType === "IbanToIban") {
      if (!isValidIban(draft.sourceAccount)) errors.sourceAccount = "شماره شبا مبدأ معتبر نیست";
      if (!isValidIban(draft.destAccount)) errors.destAccount = "شماره شبا مقصد معتبر نیست";
    } else {
      if (!isValidCardNumber(draft.sourceAccount)) errors.sourceAccount = "شماره کارت مبدأ باید ۱۶ رقم باشد";
      if (!isValidCardNumber(draft.destAccount)) errors.destAccount = "شماره کارت مقصد باید ۱۶ رقم باشد";
    }
    if (!draft.sourceHolder.trim()) errors.sourceHolder = "نام صاحب حساب مبدأ الزامی است";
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

/** The PaymentMethod payload of a draft (also used for totals math). */
export function draftMethod(draft: PaymentDraft): PaymentMethod {
  const amount = Number(draft.amount);
  if (draft.methodTag === "BankTransfer") {
    // تاریخ انتقال is user-entered; the fallback only guards unvalidated drafts.
    if (draft.bankType === "IbanToIban") {
      return {
        BankTransfer: {
          IbanToIban: {
            source_iban: normalizeIban(draft.sourceAccount),
            source_account_holder_name: draft.sourceHolder.trim() || null,
            destination_iban: normalizeIban(draft.destAccount),
            destination_account_holder_name: draft.destHolder.trim() || null,
            amount,
            date: (draft.transferDate ?? todayISO()) as string,
          },
        },
      };
    }
    return {
      BankTransfer: {
        CardToCard: {
          source_card_number: normalizeCardNumber(draft.sourceAccount) || null,
          source_account_holder_name: draft.sourceHolder.trim() || null,
          destination_card_number: normalizeCardNumber(draft.destAccount) || null,
          destination_account_holder_name: draft.destHolder.trim() || null,
          amount,
          date: (draft.transferDate ?? todayISO()) as string,
        },
      },
    };
  }
  if (draft.methodTag === "Check") {
    return {
      Check: {
        amount,
        payable_to: draft.payableTo.trim(),
        national_id: normalizeDigits(draft.checkNationalId),
        due_date: (draft.dueDate ?? todayISO()) as string,
        status: draft.status,
        check_number: draft.checkNumber.trim() === "" ? null : normalizeDigits(draft.checkNumber.trim()),
      },
    };
  }
  return { CarExchange: { car_id: draft.exchangeCarId as number } };
}

/**
 * paid_at for a draft: the user-entered transfer date for bank transfers
 * (the money moved that day), null for checks, the registration day for
 * car exchanges.
 */
export function draftPaidAt(draft: PaymentDraft): string | null {
  if (draft.methodTag === "Check") return null;
  if (draft.methodTag === "BankTransfer") return draft.transferDate ?? todayISO();
  return todayISO();
}

/** Converts a valid draft into the exact CreatePayment payload. */
export function toCreatePayment(draft: PaymentDraft): CreatePayment {
  return {
    amount: Number(draft.amount),
    method: draftMethod(draft),
    paid_at: draftPaidAt(draft),
  };
}

/** Rebuilds a draft from an existing backend payment (for editing in-session). */
export function fromPayment(payment: Payment): PaymentDraft {
  const method = payment.method;
  const draft = newPaymentDraft(
    "BankTransfer" in method ? "BankTransfer" : "Check" in method ? "Check" : "CarExchange",
    crypto.randomUUID(),
  );
  draft.amount = String(payment.amount);
  if ("BankTransfer" in method) {
    const transfer = method.BankTransfer;
    if ("IbanToIban" in transfer) {
      const payload = transfer.IbanToIban;
      draft.bankType = "IbanToIban";
      draft.transferDate = payload.date;
      draft.sourceAccount = payload.source_iban ?? "";
      draft.sourceHolder = payload.source_account_holder_name ?? "";
      draft.destAccount = payload.destination_iban ?? "";
      draft.destHolder = payload.destination_account_holder_name ?? "";
    } else {
      const payload = transfer.CardToCard;
      draft.bankType = "CardToCard";
      draft.transferDate = payload.date;
      draft.sourceAccount = payload.source_card_number ?? "";
      draft.sourceHolder = payload.source_account_holder_name ?? "";
      draft.destAccount = payload.destination_card_number ?? "";
      draft.destHolder = payload.destination_account_holder_name ?? "";
    }
  }
  if ("Check" in method) {
    const check = method.Check;
    draft.status = check.status;
    draft.dueDate = check.due_date;
    draft.payableTo = check.payable_to;
    draft.checkNationalId = check.national_id;
    draft.checkNumber = check.check_number ?? "";
  }
  if ("CarExchange" in method) {
    draft.exchangeCarId = method.CarExchange.car_id;
  }
  return draft;
}
