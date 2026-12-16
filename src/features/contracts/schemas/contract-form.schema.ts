/**
 * Master schema of the contract creation form.
 *
 * Structure mirrors the workflow: choose "new / existing by id" for each
 * referenced entity (seller, buyer, car), fill contract metadata, and attach
 * an arbitrary collection of payment drafts.
 *
 * Cross-field rules that cannot be expressed as pure field refinements
 * (e.g., "existing source requires a positive id") are collected by
 * `collectRefIssues` at submit time and applied via form.setError — this keeps
 * full control over Persian messages and field paths regardless of the zod
 * version's addIssue/path semantics.
 */

import { z } from "zod";
import { makePartyPersonSchema } from "@/features/people/schemas/person.schema";
import { makeContractCarSchema } from "@/features/vehicles/schemas/car.schema";
import { paymentDraftShapeSchema } from "@/features/payments/schemas/payment-draft.schema";
import { ISO_DATE_PATTERN } from "./contract-form.rules";

const requiredIsoDate = (message: string) =>
  z
    .string()
    .nullable()
    .superRefine((value, ctx) => {
      if (value === null || !ISO_DATE_PATTERN.test(value)) {
        ctx.addIssue({ code: "custom", message });
      }
    });

const requiredAmount = (message: string) =>
  z
    .number()
    .nullable()
    .superRefine((value, ctx) => {
      if (value === null) {
        ctx.addIssue({ code: "custom", message });
        return;
      }
      if (!Number.isSafeInteger(value) || value < 0) {
        ctx.addIssue({
          code: "custom",
          message: "مبلغ باید عدد صحیح نامنفی باشد.",
        });
      }
    });

export const contractFormSchema = z.object({
  /* طرفین معامله */
  sellerSource: z.enum(["new", "existing"]),
  sellerNew: makePartyPersonSchema("فروشنده"),
  sellerExistingId: z.number().nullable(),

  buyerSource: z.enum(["new", "existing"]),
  buyerNew: makePartyPersonSchema("خریدار"),
  buyerExistingId: z.number().nullable(),

  /* وسیله نقلیه */
  carSource: z.enum(["new", "existing"]),
  carNew: makeContractCarSchema(),
  carExistingId: z.number().nullable(),

  /* اطلاعات قرارداد */
  contractType: z
    .enum(["Purchase", "Sale"])
    .nullable()
    .superRefine((value, ctx) => {
      if (value === null) {
        ctx.addIssue({ code: "custom", message: "نوع قرارداد را انتخاب کنید." });
      }
    }),
  date: requiredIsoDate("تاریخ قرارداد را وارد کنید."),
  price: requiredAmount("مبلغ کل قرارداد را وارد کنید."),
  status: z.enum(["Paid", "Unpaid"]),

  /* شروط توافقی (اختیاری، پشتیبانی‌شده در بک‌اند) */
  withdrawalPenalty: z.number().nullable(),
  documentTransferDeadlineDays: z
    .number()
    .nullable()
    .superRefine((value, ctx) => {
      if (value !== null && (!Number.isSafeInteger(value) || value < 1 || value > 3650)) {
        ctx.addIssue({
          code: "custom",
          message: "مهلت انتقال سند باید عددی بین ۱ تا ۳۶۵۰ روز باشد.",
        });
      }
    }),

  /* تحویل خودرو (اختیاری) */
  deliveryDate: z.string().nullable(),
  deliveryTime: z.string().nullable(),

  /* پرداخت‌ها */
  payments: z.array(paymentDraftShapeSchema),
});

export type ContractFormValues = z.infer<typeof contractFormSchema>;

export interface ContractRefIssue {
  path:
    | "sellerExistingId"
    | "buyerExistingId"
    | "carExistingId";
  message: string;
}

/** Cross-field rules applied via form.setError at submit. */
export function collectRefIssues(values: ContractFormValues): ContractRefIssue[] {
  const issues: ContractRefIssue[] = [];
  if (values.sellerSource === "existing" && (values.sellerExistingId == null || values.sellerExistingId < 1)) {
    issues.push({
      path: "sellerExistingId",
      message: "شناسه فروشندهٔ موجود را وارد و بررسی کنید.",
    });
  }
  if (values.buyerSource === "existing" && (values.buyerExistingId == null || values.buyerExistingId < 1)) {
    issues.push({
      path: "buyerExistingId",
      message: "شناسه خریدارِ موجود را وارد و بررسی کنید.",
    });
  }
  if (values.carSource === "existing" && (values.carExistingId == null || values.carExistingId < 1)) {
    issues.push({
      path: "carExistingId",
      message: "شناسه وسیلهٔ نقلیهٔ موجود را وارد و بررسی کنید.",
    });
  }
  return issues;
}

export function defaultContractFormValues(): ContractFormValues {
  return {
    sellerSource: "new",
    sellerNew: {
      name: "",
      father_name: "",
      national_id: "",
      place_of_issue: "",
      phone_number: "",
      address: "",
    },
    sellerExistingId: null,
    buyerSource: "new",
    buyerNew: {
      name: "",
      father_name: "",
      national_id: "",
      place_of_issue: "",
      phone_number: "",
      address: "",
    },
    buyerExistingId: null,
    carSource: "new",
    carNew: {
      vehicle_type: "",
      police_registration_number: "",
      engine_number: "",
      chassis_number: "",
      production_year: "",
      color: "",
      license_plate: "",
    },
    carExistingId: null,
    contractType: null,
    date: null,
    price: null,
    status: "Unpaid",
    withdrawalPenalty: null,
    documentTransferDeadlineDays: null,
    deliveryDate: null,
    deliveryTime: null,
    payments: [],
  };
}
