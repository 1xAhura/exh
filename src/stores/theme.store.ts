/**
 * Theme store — light / dark / system preference, persisted to localStorage.
 *
 * The DOM class is applied by `applyThemeToDocument`; `ThemeProvider`
 * (app/providers) keeps it in sync with preference changes and the OS scheme.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

interface ThemeState {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      preference: "system",
      setPreference: (preference) => set({ preference }),
    }),
    { name: "dealership.theme.v1" },
  ),
);

export function systemPrefersDark(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

export function resolveTheme(
  preference: ThemePreference,
  systemDark: boolean,
): ResolvedTheme {
  if (preference === "system") return systemDark ? "dark" : "light";
  return preference;
}

/** Toggle the `dark` class and color-scheme on the document element. */
export function applyThemeToDocument(theme: ResolvedTheme): void {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

/** Read the current persisted preference synchronously (used pre-render). */
export function currentThemePreference(): ThemePreference {
  return useThemeStore.getState().preference;
}
