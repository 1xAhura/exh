/**
 * Application-wide providers.
 *
 * - DirectionProvider: Radix primitives must be told about RTL explicitly.
 * - QueryClientProvider: TanStack Query defaults tuned for a local desktop
 *   backend (few retries, no window-focus refetch).
 * - ThemeProvider: see theme-provider.tsx.
 * - TooltipProvider: shared tooltip timing.
 */

import * as React from "react";
import { DirectionProvider } from "@radix-ui/react-direction";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "./theme-provider";
import { Toaster } from "@/components/ui/toaster";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 20_000,
    },
  },
});

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <DirectionProvider dir="rtl">
        <ThemeProvider>
          <TooltipProvider>
            {children}
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
      </DirectionProvider>
    </QueryClientProvider>
  );
}
