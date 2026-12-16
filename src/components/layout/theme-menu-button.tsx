/**
 * Theme switcher (light / dark / system) as a dropdown with icons.
 */

import { Moon, Sun, SunMoon } from "lucide-react";
import { useThemeStore, type ThemePreference } from "@/stores/theme.store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const OPTIONS: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "روشن", icon: Sun },
  { value: "dark", label: "تیره", icon: Moon },
  { value: "system", label: "مطابق سیستم", icon: SunMoon },
];

const CURRENT_ICON: Record<ThemePreference, typeof Sun> = {
  light: Sun,
  dark: Moon,
  system: SunMoon,
};

export function ThemeMenuButton() {
  const preference = useThemeStore((s) => s.preference);
  const setPreference = useThemeStore((s) => s.setPreference);
  const Icon = CURRENT_ICON[preference];

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              aria-label="تغییر پوسته برنامه"
            >
              <Icon className="size-4" aria-hidden />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>پوسته برنامه</TooltipContent>
      </Tooltip>
      <DropdownMenuContent side="top" align="start" className="min-w-36">
        <DropdownMenuLabel>پوسته برنامه</DropdownMenuLabel>
        {OPTIONS.map((option) => {
          const OptionIcon = option.icon;
          return (
            <DropdownMenuItem
              key={option.value}
              onSelect={() => setPreference(option.value)}
              className="justify-between"
            >
              <span className="flex items-center gap-2">
                <OptionIcon className="size-4" aria-hidden />
                {option.label}
              </span>
              {preference === option.value ? (
                <span className="text-[10px] text-primary">فعال</span>
              ) : null}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
