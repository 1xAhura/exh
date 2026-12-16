import { CircleCheck, CircleAlert, Info, X } from "lucide-react";
import { useEffect } from "react";
import { cn } from "@/utils/cn";
import { useToastStore, type Toast } from "@/stores/toast-store";

const kindIcon = {
  success: { Icon: CircleCheck, className: "text-success" },
  error: { Icon: CircleAlert, className: "text-danger" },
  info: { Icon: Info, className: "text-info" },
} as const;

const AUTO_DISMISS_MS = 4200;

function ToastItem({ toast }: { toast: Toast }) {
  const dismiss = useToastStore((s) => s.dismiss);
  const { Icon, className } = kindIcon[toast.kind];

  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(toast.id), AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [dismiss, toast.id]);

  return (
    <div
      role="status"
      className={cn(
        "pointer-events-auto flex w-[340px] max-w-[calc(100vw-2rem)] items-start gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-3 shadow-pop animate-pop-in",
      )}
    >
      <Icon size={17} className={cn("mt-0.5 shrink-0", className)} />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-ink">{toast.title}</p>
        {toast.description && <p className="mt-0.5 text-xs leading-5 text-ink-3">{toast.description}</p>}
      </div>
      <button
        onClick={() => dismiss(toast.id)}
        className="rounded p-0.5 text-ink-3 transition-colors hover:text-ink"
        aria-label="بستن"
      >
        <X size={13} />
      </button>
    </div>
  );
}

/** Fixed toast stack at the bottom-inline-start corner. */
export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  if (toasts.length === 0) return null;
  return (
    <div className="pointer-events-none fixed bottom-4 start-4 z-[60] flex flex-col gap-2">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
