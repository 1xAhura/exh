/**
 * Shape-level schema for payment drafts (validated by the payment dialog
 * before entering the collection; re-checked here as a safety net).
 */

import { z } from "zod";

export const paymentDraftShapeSchema = z.object({
  localId: z.string(),
  kind: z.enum(["Cash", "BankTransfer", "Check", "CarExchange"]),
  amount: z.number().nullable(),
  paidAt: z.string().nullable(),
  status: z.enum(["Pending", "Completed", "Cancelled"]),
  transfer: z.object({
    sourceIban: z.string(),
    sourceHolder: z.string(),
    destinationIban: z.string(),
    destinationHolder: z.string(),
    transferDate: z.string().nullable(),
  }),
  check: z.object({
    payableTo: z.string(),
    nationalId: z.string(),
    dueDate: z.string().nullable(),
  }),
  exchangeCarId: z.number().nullable(),
});

export type PaymentDraftShape = z.infer<typeof paymentDraftShapeSchema>;

/**
 * Manual completeness check used at contract submit — returns the first
 * problem found so the user can fix that specific record.
 */
export function findIncompleteDraft(
  drafts: PaymentDraftShape[],
): { localId: string; message: string } | null {
  for (const draft of drafts) {
    if (draft.amount == null || draft.amount <= 0) {
      return { localId: draft.localId, message: "یکی از پرداخت‌ها مبلغ معتبری ندارد." };
    }
    if (draft.kind === "BankTransfer") {
      if (
        !draft.transfer.sourceIban ||
        !draft.transfer.sourceHolder ||
        !draft.transfer.destinationIban ||
        !draft.transfer.destinationHolder ||
        !draft.transfer.transferDate
      ) {
        return {
          localId: draft.localId,
          message: "اطلاعات یکی از انتقال‌های بانکی ناقص است.",
        };
      }
    }
    if (draft.kind === "Check") {
      if (!draft.check.payableTo || !draft.check.nationalId || !draft.check.dueDate) {
        return {
          localId: draft.localId,
          message: "اطلاعات یکی از چک‌ها (درِ وجه، کد ملی یا سررسید) ناقص است.",
        };
      }
    }
    if (draft.kind === "CarExchange" && (draft.exchangeCarId == null || draft.exchangeCarId <= 0)) {
      return { localId: draft.localId, message: "خودرو معوض یکی از پرداخت‌ها انتخاب نشده است." };
    }
  }
  return null;
}
