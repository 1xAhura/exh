/**
 * Sonner toaster configured for a Persian RTL desktop app.
 * Use `toast` exported here everywhere so styling stays consistent.
 */

import { Toaster as Sonner, toast } from "sonner";
import { useThemeStore } from "@/stores/theme.store";

function Toaster() {
  const preference = useThemeStore((s) => s.preference);
  return (
    <Sonner
      dir="rtl"
      theme={preference}
      position="bottom-center"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          description: "text-xs opacity-80",
        },
      }}
    />
  );
}

export { Toaster, toast };
