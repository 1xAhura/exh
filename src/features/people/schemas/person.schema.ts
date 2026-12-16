/**
 * Person form schemas (zod).
 *
 * The backend accepts all-optional `CreatePerson`; the base schema therefore
 * only enforces text length limits. Party schemas used inside contract forms
 * additionally require the name so every contract has an identifiable
 * buyer/seller (list_contracts renders these names).
 */

import { z } from "zod";
import { TEXT_LIMITS } from "@/types/common";

export const personFormSchema = z.object({
  name: z.string().max(TEXT_LIMITS.medium),
  father_name: z.string().max(TEXT_LIMITS.medium),
  national_id: z.string().max(TEXT_LIMITS.id),
  place_of_issue: z.string().max(TEXT_LIMITS.short),
  phone_number: z.string().max(TEXT_LIMITS.phone),
  address: z.string().max(TEXT_LIMITS.long),
});

/** Contract-grade party schema; `roleLabel` personalizes error messages. */
export function makePartyPersonSchema(roleLabel: string) {
  return personFormSchema.extend({
    name: z
      .string()
      .min(1, `نام ${roleLabel} را وارد کنید.`)
      .max(TEXT_LIMITS.medium),
  });
}

export type PersonFormSchemaValues = z.infer<typeof personFormSchema>;

export const EMPTY_PERSON_FORM_DEFAULTS: PersonFormSchemaValues = {
  name: "",
  father_name: "",
  national_id: "",
  place_of_issue: "",
  phone_number: "",
  address: "",
};
