import { useEffect } from "react";
import { useSyncExternalStore } from "react";
import { resolveTheme, useThemeStore, type ThemeMode } from "@/stores/theme-store";

/**
 * Applies the theme mode to <html> and keeps it in sync with the OS setting
 * while mode === "system".
 */
export function useApplyTheme(): void {
  const mode = useThemeStore((s) => s.mode);

  const subscribe = (onChange: () => void) => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  };

  const systemPrefersDark = useSyncExternalStore(
    subscribe,
    () => window.matchMedia("(prefers-color-scheme: dark)").matches,
    () => false,
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", resolveTheme(mode, systemPrefersDark) === "dark");
  }, [mode, systemPrefersDark]);
}

export type { ThemeMode };
