import { CarFront, FileText, LayoutDashboard, Users, Wallet } from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/utils/cn";

const items = [
  { to: "/", label: "داشبورد", icon: LayoutDashboard, end: true },
  { to: "/contracts", label: "قراردادها", icon: FileText, end: false },
  { to: "/payments", label: "پرداخت‌ها", icon: Wallet, end: false },
  { to: "/people", label: "اشخاص", icon: Users, end: false },
  { to: "/vehicles", label: "خودروها", icon: CarFront, end: false },
] as const;

export function Sidebar() {
  return (
    <aside className="flex h-full w-[248px] shrink-0 flex-col border-e border-line bg-surface">
      <div className="flex items-center gap-3 px-4 pt-5 pb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-on-brand">
          <CarFront size={22} strokeWidth={2} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink">سامانه مدیریت نمایشگاه</p>
          <p className="truncate text-xs text-ink-3">قراردادها و معاملات خودرو</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors duration-150",
                isActive
                  ? "bg-brand-soft text-brand-on-soft"
                  : "text-ink-2 hover:bg-surface-2 hover:text-ink",
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute -end-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-brand" />
                )}
                <Icon size={17} strokeWidth={isActive ? 2.2 : 1.9} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-line px-4 py-3">
        <p className="text-[11px] leading-5 text-ink-3">
          نسخه ۱٫۰٫۰ — داده‌ها در حافظه برنامه نگهداری می‌شوند
        </p>
      </div>
    </aside>
  );
}
