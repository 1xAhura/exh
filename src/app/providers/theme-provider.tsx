/**
 * Theme provider — applies the persisted preference to the document and keeps
 * it in sync with the OS color scheme when "system" is selected.
 */

import * as React from "react";
import {
  applyThemeToDocument,
  resolveTheme,
  systemPrefersDark,
  useThemeStore,
} from "@/stores/theme.store";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const preference = useThemeStore((s) => s.preference);

  React.useEffect(() => {
    const apply = () => applyThemeToDocument(resolveTheme(preference, systemPrefersDark()));
    apply();

    if (preference !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => apply();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [preference]);

  return <>{children}</>;
}
