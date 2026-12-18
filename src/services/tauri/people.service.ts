/**
 * People commands — mirrors the people commands in lib.rs:
 * `list_people`, `create_person`, `update_person`, `delete_person`, `get_person`.
 */

import type { CreatePerson, Person, PersonSummary } from "@/types/domain";
import { invoke } from "./invoke";

export function listPeople(): Promise<PersonSummary[]> {
  return invoke<PersonSummary[]>("list_people", {});
}

export function createPerson(person: CreatePerson): Promise<number> {
  return invoke<number>("create_person", { person });
}

/** Full-record update: `updated_person` is the complete Person including its id. */
export function updatePerson(person: Person): Promise<void> {
  return invoke<void>("update_person", { updatedPerson: person });
}

export function deletePerson(id: number): Promise<void> {
  return invoke<void>("delete_person", { id });
}

export function getPerson(id: number): Promise<Person> {
  return invoke<Person>("get_person", { id });
}
