/**
 * TanStack Query client. Backend state is only mutated through this app's
 * mutations (which invalidate explicitly), so caching is conservative.
 */

import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Number.POSITIVE_INFINITY,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const queryKeys = {
  contracts: ["contracts"] as const,
  /** Received commissions report — derived from settled contracts and
   *  nested under the contracts key, so every contract, people or car
   *  invalidation refreshes it. */
  receivedCommissions: ["contracts", "received-commissions"] as const,
  contract: (id: number) => ["contract", id] as const,
  contractSummary: (id: number) => ["contract-summary", id] as const,
  contractProfit: (id: number) => ["contract-profit", id] as const,
  /** Prefix matching every contract's profit report — used to refresh them all. */
  contractProfitPrefix: ["contract-profit"] as const,
  profitSummary: ["profit-summary"] as const,
  people: ["people"] as const,
  person: (id: number) => ["person", id] as const,
  cars: ["cars"] as const,
  car: (id: number) => ["car", id] as const,
  /** Dealership assets — get_owned_cars (Owned and still InStock). */
  ownedCars: ["owned-cars"] as const,
  /** Inventory report — get_inventory_cars (every car currently InStock). */
  inventoryCars: ["inventory-cars"] as const,
  payments: ["payments"] as const,
  paymentDetail: (id: number) => ["payment-detail", id] as const,
  operatingExpenses: ["operating-expenses"] as const,
};
