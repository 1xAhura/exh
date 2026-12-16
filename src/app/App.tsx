import { QueryClientProvider } from "@tanstack/react-query";
import { AppRouter } from "./router";
import { Toaster } from "@/components/ui/toaster";
import { queryClient } from "@/lib/query-client";
import { useApplyTheme } from "@/hooks/use-theme";

export function App() {
  useApplyTheme();
  return (
    <QueryClientProvider client={queryClient}>
      <AppRouter />
      <Toaster />
    </QueryClientProvider>
  );
}
