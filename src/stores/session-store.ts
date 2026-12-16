/**
 * Session-scoped record store.
 *
 * The backend keeps state in memory and exposes no list commands for people,
 * cars or payments (only `get_*` by id). This store holds the records the
 * app itself created or fetched during the current session, so lists stay
 * truthful: it is never persisted and always empty after a restart, exactly
 * like the backend state.
 */

import { create } from "zustand";
import type { Car, Person, Payment } from "@/types/domain";

interface SessionState {
  people: Record<number, Person>;
  cars: Record<number, Car>;
  payments: Record<number, Payment>;
  addPerson: (person: Person) => void;
  addCar: (car: Car) => void;
  addPayment: (payment: Payment) => void;
  updatePaymentStatus: (id: number, status: Payment["status"]) => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  people: {},
  cars: {},
  payments: {},
  addPerson: (person) => set((s) => ({ people: { ...s.people, [person.id]: person } })),
  addCar: (car) => set((s) => ({ cars: { ...s.cars, [car.id]: car } })),
  addPayment: (payment) => set((s) => ({ payments: { ...s.payments, [payment.id]: payment } })),
  updatePaymentStatus: (id, status) =>
    set((s) => {
      const existing = s.payments[id];
      if (!existing) return s;
      return { payments: { ...s.payments, [id]: { ...existing, status } } };
    }),
}));

/**
 * Ordered newest-first derivations. Hooks subscribe to the raw record maps
 * (stable references) and memoize these derivations — a selector returning a
 * fresh array each call would re-render forever under useSyncExternalStore.
 */
export function sessionPeople(people: Record<number, Person>): Person[] {
  return Object.values(people).sort((a, b) => b.id - a.id);
}

export function sessionCars(cars: Record<number, Car>): Car[] {
  return Object.values(cars).sort((a, b) => b.id - a.id);
}

export function sessionPayments(payments: Record<number, Payment>): Payment[] {
  return Object.values(payments).sort((a, b) => b.id - a.id);
}
