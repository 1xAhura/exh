/**
 * Root application shell: dark sidebar (right side in RTL), sticky header with
 * breadcrumbs and global actions, and the routed content area.
 */

import { Outlet, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppHeader } from "@/components/layout/app-header";
import { PreviewBanner } from "@/components/layout/preview-banner";
import { useKeyboardShortcut } from "@/hooks/use-keyboard-shortcut";

export function RootLayout() {
  const navigate = useNavigate();

  // Ctrl+Alt+N opens the new-contract form from anywhere.
  useKeyboardShortcut("n", { altKey: true, ctrlKey: true }, () =>
    navigate("/contracts/new"),
  );

  return (
    <div className="flex h-dvh overflow-hidden">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main className="flex-1 overflow-y-auto">
          <motion.div
            className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6 lg:px-8"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
        <PreviewBanner />
      </div>
    </div>
  );
}
