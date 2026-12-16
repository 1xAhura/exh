/**
 * Directory store — a client-side cache of backend records.
 *
 * WHY THIS EXISTS (backend limitation, kept honest):
 *   lib.rs exposes only `create_*` and single-id `get_*` commands for people
 *   and cars, and for payments only `create_payment` / `update_payment_status`.
 *   There is no `list_people`, `list_cars`, or `get_payment`. Consequently the
 *   frontend cannot re-fetch payment details or enumerate people/cars from the
 *   backend alone.
 *
 * WHAT IT STORES: exact backend-shaped records whose content was either
 * returned by `get_person` / `get_car` / `get_contract` or constructed from
 * the exact payload just accepted by a `create_*` command (the backend keeps
 * the payload verbatim and only assigns the top-level id, so the cached record
 * is exactly what the backend stores — nothing is fabricated).
 *
 * WHAT IT IS NOT: a database. Records created on another device (or before the
 * cache was cleared) will not appear here; those flows always allow entering
 * the id manually and fetching via the real `get_*` commands.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Car, Contract, Payment, Person } from "@/services/tauri/types";

interface DirectoryState {
  people: Record<number, Person>;
  cars: Record<number, Car>;
  payments: Record<number, Payment>;
  contracts: Record<number, Contract>;
  upsertPerson: (person: Person) => void;
  upsertCar: (car: Car) => void;
  upsertPayment: (payment: Payment) => void;
  upsertContract: (contract: Contract) => void;
}

export const useDirectoryStore = create<DirectoryState>()(
  persist(
    (set) => ({
      people: {},
      cars: {},
      payments: {},
      contracts: {},
      upsertPerson: (person) =>
        set((state) => ({ people: { ...state.people, [person.id]: person } })),
      upsertCar: (car) =>
        set((state) => ({ cars: { ...state.cars, [car.id]: car } })),
      upsertPayment: (payment) =>
        set((state) => ({ payments: { ...state.payments, [payment.id]: payment } })),
      upsertContract: (contract) =>
        set((state) => ({
          contracts: { ...state.contracts, [contract.id]: contract },
        })),
    }),
    { name: "dealership.directory.v1" },
  ),
);

/** Read-only access outside React (queries, services). */
export function getDirectorySnapshot() {
  return useDirectoryStore.getState();
}

/** Sorted known-people selectors. */
export function knownPeopleSorted(): Person[] {
  const people = useDirectoryStore.getState().people;
  return Object.values(people).sort((a, b) => b.id - a.id);
}

export function knownCarsSorted(): Car[] {
  const cars = useDirectoryStore.getState().cars;
  return Object.values(cars).sort((a, b) => b.id - a.id);
}
