import { Moon, Sun, SunMoon } from "lucide-react";
import { Segmented } from "@/components/ui/segmented";
import { useThemeStore, type ThemeMode } from "@/stores/theme-store";

const items: ReadonlyArray<{ value: ThemeMode; label: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number }> }> = [
  { value: "light", label: "روشن", icon: Sun },
  { value: "dark", label: "تیره", icon: Moon },
  { value: "system", label: "سیستم", icon: SunMoon },
];

export function ThemeToggle() {
  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);
  return <Segmented items={items} value={mode} onChange={setMode} ariaLabel="تغییر پوسته" size="sm" />;
}
