import type { LucideIcon } from "lucide-react";
import { Car, FileSignature, LayoutDashboard, Users } from "lucide-react";

export const APP_NAME = "سامانه مدیریت معاملات خودرو";
export const APP_SHORT_NAME = "معاملات خودرو";
export const APP_VERSION = "1.0.0";

export interface NavItem {
  path: string;
  title: string;
  icon: LucideIcon;
  /** Match pattern for active state. */
  match: string;
}

/** Primary navigation. Payments live inside contracts, not as a top-level area. */
export const NAV_ITEMS: NavItem[] = [
  { path: "/", title: "داشبورد", icon: LayoutDashboard, match: "/" },
  { path: "/contracts", title: "قراردادها", icon: FileSignature, match: "/contracts" },
  { path: "/people", title: "اشخاص", icon: Users, match: "/people" },
  { path: "/vehicles", title: "وسایل نقلیه", icon: Car, match: "/vehicles" },
];
