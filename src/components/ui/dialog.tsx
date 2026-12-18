import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/**
 * Modal dialog built on Radix Dialog (focus trap, escape, aria wiring).
 * Sizes: sm (420px) for confirmations, md (560px) for forms, lg (760px) for
 * document views. Content slides/fades subtly via data-state animations.
 */

type Size = "sm" | "md" | "lg";

const sizeClasses: Record<Size, string> = {
  sm: "max-w-[420px]",
  md: "max-w-[560px]",
  lg: "max-w-[760px]",
};

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

export function Dialog({ open, onOpenChange, children }: DialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {children}
    </DialogPrimitive.Root>
  );
}

interface DialogContentProps {
  title: string;
  description?: string;
  size?: Size;
  /** Adds .print-area so the open dialog is the only printed element. */
  printable?: boolean;
  hideClose?: boolean;
  bodyClassName?: string;
  /** Optional action bar pinned below the scrollable body. */
  footer?: ReactNode;
  children: ReactNode;
}

export function DialogContent({
  title,
  description,
  size = "md",
  printable = false,
  hideClose = false,
  bodyClassName,
  footer,
  children,
}: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-black/45 animate-fade-in" />
      <DialogPrimitive.Content
        className={cn(
          "fixed top-1/2 left-1/2 z-50 flex max-h-[86vh] w-[calc(100vw-2.5rem)] -translate-x-1/2 -translate-y-1/2 flex-col",
          "rounded-xl border border-line bg-surface shadow-pop animate-pop-in focus:outline-none",
          sizeClasses[size],
          printable && "print-area",
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-3.5">
          <div>
            <DialogPrimitive.Title className="text-sm font-semibold text-ink">{title}</DialogPrimitive.Title>
            {description && (
              <DialogPrimitive.Description className="mt-1 text-xs text-ink-2">
                {description}
              </DialogPrimitive.Description>
            )}
          </div>
          {!hideClose && (
            <DialogPrimitive.Close
              className="rounded-md p-1 text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink"
              aria-label="بستن"
            >
              <X size={16} />
            </DialogPrimitive.Close>
          )}
        </div>
        <div className={cn("flex-1 overflow-y-auto px-5 py-4", bodyClassName)}>{children}</div>
        {footer && <div className="border-t border-line px-5 py-3">{footer}</div>}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

/** Radix exports needed by callers that compose custom footers. */
export const DialogClose = DialogPrimitive.Close;
