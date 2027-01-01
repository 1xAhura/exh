import { Outlet, useLocation } from "react-router-dom";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { Sidebar } from "./sidebar";

const SECTION_TITLES: Array<[string, string]> = [
  ["/contracts/new", "ثبت قرارداد جدید"],
  ["/contracts", "قراردادها"],
  ["/payments", "پرداخت‌ها"],
  ["/reports/inventory", "گزارش موجودی نمایشگاه"],
  ["/reports/expenses", "گزارش هزینه‌های جاری"],
  ["/people", "اشخاص"],
  ["/vehicles", "خودروها"],
  ["/", "داشبورد"],
];

function sectionTitle(pathname: string): string {
  for (const [prefix, title] of SECTION_TITLES) {
    if (prefix === "/" ? pathname === "/" : pathname.startsWith(prefix)) return title;
  }
  return "سامانه مدیریت نمایشگاه";
}

export function AppLayout() {
  const { pathname } = useLocation();
  return (
    <div className="flex h-screen overflow-hidden bg-bg">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-surface px-6">
          <h2 className="text-[13px] font-medium text-ink-2">{sectionTitle(pathname)}</h2>
          <ThemeToggle />
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1080px] px-6 py-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
