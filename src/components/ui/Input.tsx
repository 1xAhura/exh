import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

/**
 * Text input. `invalid` marks the field-level error state; the base
 * direction follows the document (RTL) and can be overridden per field for
 * identifier-style inputs via the `dir` attribute.
 */
export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(
  function Input({ className, invalid, ...rest }, ref) {
    return (
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          "h-9 w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-3",
          "transition-colors duration-150",
          "focus:outline-none focus:ring-2 focus:ring-brand-ring focus:border-brand",
          "disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-ink-3",
          invalid ? "border-danger" : "border-line-strong hover:border-ink-3/60",
          className,
        )}
        {...rest}
      />
    );
  },
);

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }>(
  function Textarea({ className, invalid, rows = 3, ...rest }, ref) {
    return (
      <textarea
        ref={ref}
        rows={rows}
        aria-invalid={invalid || undefined}
        className={cn(
          "w-full rounded-lg border bg-surface px-3 py-2 text-sm leading-6 text-ink placeholder:text-ink-3",
          "transition-colors duration-150",
          "focus:outline-none focus:ring-2 focus:ring-brand-ring focus:border-brand",
          "disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-ink-3",
          invalid ? "border-danger" : "border-line-strong hover:border-ink-3/60",
          className,
        )}
        {...rest}
      />
    );
  },
);
