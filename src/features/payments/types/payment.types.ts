/**
 * Payment view-models.
 *
 * The backend `PaymentMethod` is an externally-tagged enum with very different
 * payloads per variant. The form works with a flat `PaymentDraft` (one object
 * with per-kind sub-objects) which is converted to the exact `CreatePayment`
 * payload at submit time — see `payment-mapping.ts`. Drafts only become real
 * backend records when the contract is saved; nothing is persisted before then.
 */

import type { CreatePayment, Payment, PaymentStatus } from "@/services/tauri/types";
import type { IsoDate } from "@/types/common";
import type { PaymentDraftKind } from "@/lib/constants/types";

export type { PaymentDraftKind };

export interface PaymentDraft {
  /** Form-scoped unique key (never sent to the backend). */
  localId: string;
  kind: PaymentDraftKind;
  /** Exact rial integer, or null while unfinished. */
  amount: number | null;
  /** Optional registration date (backend `paid_at`). */
  paidAt: IsoDate | null;
  status: PaymentStatus;
  transfer: {
    sourceIban: string;
    sourceHolder: string;
    destinationIban: string;
    destinationHolder: string;
    transferDate: IsoDate | null;
  };
  check: {
    payableTo: string;
    nationalId: string;
    dueDate: IsoDate | null;
  };
  /** Id of the car accepted as the exchange vehicle (must exist in backend). */
  exchangeCarId: number | null;
}

/** Default payment status per method, honoring business semantics:
 * a registered check is NOT assumed collected; cash/transfer/exchange
 * are completed at signing by default but stay editable. */
export const DEFAULT_STATUS_BY_KIND: Record<PaymentDraftKind, PaymentStatus> = {
  Cash: "Completed",
  BankTransfer: "Completed",
  Check: "Pending",
  CarExchange: "Completed",
};

export function createEmptyDraft(kind: PaymentDraftKind): PaymentDraft {
  return {
    localId: newLocalId(),
    kind,
    amount: null,
    paidAt: null,
    status: DEFAULT_STATUS_BY_KIND[kind],
    transfer: {
      sourceIban: "",
      sourceHolder: "",
      destinationIban: "",
      destinationHolder: "",
      transferDate: null,
    },
    check: { payableTo: "", nationalId: "", dueDate: null },
    exchangeCarId: null,
  };
}

/** Small collision-safe local id (form-scoped only). */
export function newLocalId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `local-${Date.now()}-${Math.round(Math.random() * 1e9)}`;
}

/** Serializable subset used by the dialog form. */
export type PaymentDraftInput = Omit<PaymentDraft, "localId">;

export type { CreatePayment, Payment };
