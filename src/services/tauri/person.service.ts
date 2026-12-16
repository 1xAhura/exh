/**
 * Person domain service — exact wrappers over the backend commands
 * `create_person` and `get_person`. The backend deliberately exposes no list
 * or delete operations for people; see ARCHITECTURE.md for the consequences.
 */

import { invokeCommand } from "./commands";
import type { CreatePerson, Person } from "./types";

/** Register a new person; resolves with the backend-assigned id. */
export async function createPerson(payload: CreatePerson): Promise<number> {
  return invokeCommand("create_person", { person: payload });
}

/** Fetch a person by id (real backend read). */
export async function fetchPerson(id: number): Promise<Person> {
  return invokeCommand("get_person", { id });
}
