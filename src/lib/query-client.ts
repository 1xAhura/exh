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
  contract: (id: number) => ["contract", id] as const,
  person: (id: number) => ["person", id] as const,
  car: (id: number) => ["car", id] as const,
};
