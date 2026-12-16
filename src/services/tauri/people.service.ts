/**
 * People commands — mirrors `create_person` and `get_person` in lib.rs.
 *
 * Not supported by the backend (and therefore not exposed here):
 * listing all people, updating, and deleting. The UI keeps a session-scoped
 * list of records that were created or fetched through these commands.
 */

import type { CreatePerson, Person } from "@/types/domain";
import { invoke } from "./invoke";

export function createPerson(person: CreatePerson): Promise<number> {
  return invoke<number>("create_person", { person });
}

export function getPerson(id: number): Promise<Person> {
  return invoke<Person>("get_person", { id });
}
