/**
 * Person form view-model and mapping to the backend `CreatePerson` payload.
 * All backend fields are `Option<String>` — empty strings become null.
 */

import type { CreatePerson, Person } from "@/services/tauri/types";
import { TEXT_LIMITS } from "@/types/common";

export interface PersonFormValues {
  name: string;
  father_name: string;
  national_id: string;
  place_of_issue: string;
  phone_number: string;
  address: string;
}

export const EMPTY_PERSON_FORM: PersonFormValues = {
  name: "",
  father_name: "",
  national_id: "",
  place_of_issue: "",
  phone_number: "",
  address: "",
};

function orNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

export function personFormToCreatePerson(values: PersonFormValues): CreatePerson {
  return {
    name: orNull(values.name),
    father_name: orNull(values.father_name),
    national_id: orNull(values.national_id),
    place_of_issue: orNull(values.place_of_issue),
    address: orNull(values.address),
    phone_number: orNull(values.phone_number),
  };
}

/** Build a backend-shaped Person right after `create_person` returns an id. */
export function personFromCreation(id: number, payload: CreatePerson): Person {
  return { id, ...payload };
}

export const PERSON_TEXT_LIMITS = TEXT_LIMITS;
