import { forwardRef } from "react";
import { cn } from "@/utils/cn";
import { groupDigits, toLatinDigits, toPersianDigits } from "@/utils/format";
import { Input } from "./input";

/**
 * Rial amount input. Keeps the raw Latin-digit string in form state while
 * displaying grouped Persian digits. Decimal input is impossible by design:
 * every keystroke strips anything that is not a digit.
 */
interface RialInputProps {
  value: string;
  onChange: (raw: string) => void;
  invalid?: boolean;
  disabled?: boolean;
  id?: string;
  placeholder?: string;
  className?: string;
  /** Optional explicit limit guard for huge inputs (default: 16 digits). */
  maxDigits?: number;
}

function displayValue(raw: string): string {
  if (raw === "") return "";
  const grouped = groupDigits(raw);
  return toPersianDigits(grouped);
}

export const RialInput = forwardRef<HTMLInputElement, RialInputProps>(function RialInput(
  { value, onChange, invalid, disabled, className, maxDigits = 16, ...rest },
  ref,
) {
  return (
    <div className={cn("relative", className)}>
      <Input
        ref={ref}
        inputMode="numeric"
        dir="ltr"
        className="pe-12 text-end tracking-wide"
        value={displayValue(value)}
        invalid={invalid}
        disabled={disabled}
        onChange={(e) => {
          let raw = toLatinDigits(e.target.value).replace(/\D/g, "");
          if (raw.length > maxDigits) raw = raw.slice(0, maxDigits);
          // Strip leading zeros: amounts are positive integers.
          raw = raw.replace(/^0+(?=\d)/, "");
          onChange(raw);
        }}
        {...rest}
      />
      <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs text-ink-3">
        ریال
      </span>
    </div>
  );
});
