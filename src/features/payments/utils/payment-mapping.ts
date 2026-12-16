/**
 * Draft <-> backend payload conversion.
 *
 * Verified against lib.rs:
 * - The backend stores `CreatePayment` verbatim and assigns only the top-level
 *   id. Nested `BankTransfer`/`InstallmentCheck` keep the `id` we send — the
 *   frontend sends 0 so the value is explicit and consistent.
 * - `Payment.amount` and the nested method amounts are separate fields; they
 *   are kept synchronized here by construction (single amount input).
 */

import type {
  BankTransfer,
  CreatePayment,
  InstallmentCheck,
  Payment,
  PaymentMethod,
} from "@/services/tauri/types";
import type { PaymentDraft, PaymentDraftKind } from "../types/payment.types";
import { isBankTransferMethod, isCarExchangeMethod, isCheckMethod } from "@/services/tauri/types";

export class PaymentDraftIncompleteError extends Error {
  constructor() {
    super("Cannot convert an incomplete payment draft to a backend payload");
    this.name = "PaymentDraftIncompleteError";
  }
}

/** Convert a validated draft into the exact `CreatePayment` command payload. */
export function draftToCreatePayment(draft: PaymentDraft): CreatePayment {
  const amount = draft.amount;
  if (amount == null) throw new PaymentDraftIncompleteError();

  let method: PaymentMethod;
  switch (draft.kind) {
    case "Cash":
      method = "Cash";
      break;
    case "BankTransfer": {
      const t = draft.transfer;
      if (
        !t.sourceIban ||
        !t.sourceHolder ||
        !t.destinationIban ||
        !t.destinationHolder ||
        !t.transferDate
      ) {
        throw new PaymentDraftIncompleteError();
      }
      const transfer: BankTransfer = {
        id: 0,
        source_iban: t.sourceIban,
        source_account_holder_name: t.sourceHolder,
        destination_iban: t.destinationIban,
        destination_account_holder_name: t.destinationHolder,
        amount,
        date: t.transferDate,
      };
      method = { BankTransfer: transfer };
      break;
    }
    case "Check": {
      const c = draft.check;
      if (!c.payableTo || !c.nationalId || !c.dueDate) {
        throw new PaymentDraftIncompleteError();
      }
      const check: InstallmentCheck = {
        id: 0,
        amount,
        payable_to: c.payableTo,
        national_id: c.nationalId,
        due_date: c.dueDate,
      };
      method = { Check: check };
      break;
    }
    case "CarExchange": {
      if (draft.exchangeCarId == null) throw new PaymentDraftIncompleteError();
      method = { CarExchange: { car_id: draft.exchangeCarId } };
      break;
    }
  }

  return {
    amount,
    method,
    paid_at: draft.paidAt,
    status: draft.status,
  };
}

/**
 * Build the backend-shaped `Payment` record from a creation result.
 * This is exactly what the backend stores (payload verbatim + assigned id),
 * so the directory cache never fabricates data.
 */
export function paymentRecordFromCreation(
  id: number,
  payload: CreatePayment,
): Payment {
  return { id, ...payload };
}

export interface PaymentMethodDescription {
  kind: PaymentDraftKind;
  /** One-line human summary (e.g. bank name / due date), Persian. */
  details: Array<{ label: string; value: string; mono?: boolean }>;
}

/** Human-readable description of any backend `PaymentMethod` value. */
export function describePaymentMethod(method: PaymentMethod): PaymentMethodDescription {
  if (method === "Cash") {
    return { kind: "Cash", details: [] };
  }
  if (isBankTransferMethod(method)) {
    const t = method.BankTransfer;
    return {
      kind: "BankTransfer",
      details: [
        { label: "شبا مبدا", value: t.source_iban, mono: true },
        { label: "صاحب حساب مبدا", value: t.source_account_holder_name },
        { label: "شبا مقصد", value: t.destination_iban, mono: true },
        { label: "صاحب حساب مقصد", value: t.destination_account_holder_name },
        { label: "تاریخ انتقال", value: t.date },
      ],
    };
  }
  if (isCheckMethod(method)) {
    const c = method.Check;
    return {
      kind: "Check",
      details: [
        { label: "در وجه", value: c.payable_to },
        { label: "کد ملی گیرنده", value: c.national_id, mono: true },
        { label: "سررسید", value: c.due_date },
      ],
    };
  }
  if (isCarExchangeMethod(method)) {
    return {
      kind: "CarExchange",
      details: [
        { label: "شناسه خودرو معوض", value: String(method.CarExchange.car_id), mono: true },
      ],
    };
  }
  // Exhaustiveness guard for future backend variants.
  return { kind: "Cash", details: [] };
}

/** Which `PaymentDraft` slot a backend method belongs to. */
export function kindOfMethod(method: PaymentMethod): PaymentDraftKind {
  if (method === "Cash") return "Cash";
  if (isBankTransferMethod(method)) return "BankTransfer";
  if (isCheckMethod(method)) return "Check";
  if (isCarExchangeMethod(method)) return "CarExchange";
  return "Cash";
}
