/**
 * Sidebar navigation. Permanently dark chrome works in both themes; collapsible
 * to icon-only mode (persisted). In RTL the sidebar renders on the right side
 * naturally because it is the first child of the shell flex row.
 */

import { NavLink, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { ChevronsLeft, ChevronsRight, CarFront } from "lucide-react";
import { NAV_ITEMS, APP_SHORT_NAME, APP_VERSION } from "@/app/config/app-config";
import { useUiStore } from "@/stores/ui.store";
import { ThemeMenuButton } from "@/components/layout/theme-menu-button";
import { cn } from "@/lib/utils";

function isItemActive(match: string, pathname: string): boolean {
  if (match === "/") return pathname === "/";
  return pathname === match || pathname.startsWith(`${match}/`);
}

export function AppSidebar() {
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const toggle = useUiStore((s) => s.toggleSidebar);
  const location = useLocation();

  return (
    <aside
      className={cn(
        "relative flex h-dvh shrink-0 flex-col border-s bg-sidebar text-sidebar-foreground transition-[width] duration-200 ease-out",
        collapsed ? "w-16" : "w-60",
      )}
    >
      {/* Brand */}
      <div className="flex h-14 items-center gap-2.5 border-b border-sidebar-border px-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-sidebar-active text-sidebar-primary">
          <CarFront className="size-5" aria-hidden />
        </div>
        {!collapsed ? (
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{APP_SHORT_NAME}</p>
            <p className="truncate text-[10px] text-sidebar-muted">
              بنگاه خرید و فروش خودرو
            </p>
          </div>
        ) : null}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-3" aria-label="ناوبری اصلی">
        {NAV_ITEMS.map((item) => {
          const active = isItemActive(item.match, location.pathname);
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                "group relative flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm outline-none transition-colors",
                "focus-visible:ring-2 focus-visible:ring-sidebar-primary/60",
                active
                  ? "bg-sidebar-active font-medium text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
              title={collapsed ? item.title : undefined}
            >
              {/* active edge indicator */}
              {active ? (
                <motion.span
                  layoutId="nav-indicator"
                  className="absolute inset-y-1 -end-0.5 w-0.5 rounded-full bg-sidebar-primary"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              ) : null}
              <Icon className="size-4 shrink-0" aria-hidden />
              {!collapsed ? <span className="truncate">{item.title}</span> : null}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="space-y-2 border-t border-sidebar-border px-2 py-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <ThemeMenuButton />
          {!collapsed ? <span className="text-[10px] text-sidebar-muted">نسخه {APP_VERSION}</span> : null}
        </div>
        <button
          type="button"
          onClick={toggle}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs text-sidebar-muted outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-primary/60",
          )}
          aria-label={collapsed ? "بازکردن نوار کناری" : "بستن نوار کناری"}
        >
          {collapsed ? (
            <ChevronsLeft className="size-4 shrink-0" aria-hidden />
          ) : (
            <ChevronsRight className="size-4 shrink-0" aria-hidden />
          )}
          {!collapsed ? <span>جمع‌کردن نوار کناری</span> : null}
        </button>
      </div>
    </aside>
  );
}
