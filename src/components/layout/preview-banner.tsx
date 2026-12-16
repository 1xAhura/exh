/**
 * Persistent banner shown while the dev-only preview backend is active.
 * It makes absolutely clear that data on screen is synthetic and that the
 * real desktop backend is not connected.
 */

import { TriangleAlert } from "lucide-react";
import { isPreviewModeActive } from "@/services/tauri/preview/mock-backend";

export function PreviewBanner() {
  if (!isPreviewModeActive()) return null;
  return (
    <div className="fixed bottom-4 end-4 z-40 flex max-w-72 items-start gap-2 rounded-md border border-warning/50 bg-warning/15 px-3 py-2 text-[11px] leading-relaxed shadow-md backdrop-blur">
      <TriangleAlert className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden />
      <span>
        <strong className="font-semibold">حالت پیش‌نمایش:</strong> داده‌های نمایشی بدون
        بک‌اند واقعی؛ با بازآوری صفحه بازنشانی می‌شوند.
      </span>
    </div>
  );
}
