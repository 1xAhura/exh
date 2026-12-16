/**
 * Rial amount input.
 *
 * - Accepts Persian/Arabic/Latin digits and group separators; normalizes on entry.
 * - Emits exact integers (or null) — formatted strings never leave this component.
 * - While focused the field shows plain digits; on blur it shows Persian digits
 *   with fa-IR grouping. A spelled-out (words) hint verifies amounts against
 *   the paper contract.
 * - Values beyond the exact-integer range are rejected with an inline warning
 *   instead of silently losing precision.
 */

import * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { normalizeDigits } from "@/lib/formatters/digits";
import { groupInt, parseIntSafe } from "@/lib/formatters/number";
import { rialWords } from "@/lib/formatters/money";

export interface AmountInputProps
  extends Omit<
    React.ComponentProps<"input">,
    "value" | "onChange" | "type" | "inputMode"
  > {
  value: number | null;
  onChange: (value: number | null) => void;
  /** Show the spelled-out rial amount under the field (default true). */
  showWords?: boolean;
}

const DIGITS_ONLY = /^\d+$/;
const SEPARATORS = /[٬,\u066C\u066B\u060C\s]/g;
const MAX_INPUT_DIGITS = 18; // beyond exact-safe range anyway

export function AmountInput({
  value,
  onChange,
  showWords = true,
  className,
  ...props
}: AmountInputProps) {
  const [display, setDisplay] = React.useState<string>(() =>
    value == null ? "" : groupInt(value),
  );
  const [overflow, setOverflow] = React.useState(false);

  // Resynchronize when the external value changes (reset, edit, etc.).
  React.useEffect(() => {
    const current = display === "" ? null : parseIntSafe(display);
    if ((value ?? null) !== (current ?? null)) {
      setDisplay(value == null ? "" : groupInt(value));
      setOverflow(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const words = showWords && value != null && value > 0 ? rialWords(value) : null;

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = normalizeDigits(event.target.value)
      .replace(SEPARATORS, "")
      .replace(/^\+/, "");
    if (raw === "") {
      setDisplay("");
      setOverflow(false);
      onChange(null);
      return;
    }
    if (!DIGITS_ONLY.test(raw) || raw.length > MAX_INPUT_DIGITS) return;
    const parsed = parseIntSafe(raw);
    setDisplay(raw);
    setOverflow(parsed == null);
    onChange(parsed);
  };

  const handleBlur = () => {
    const parsed = parseIntSafe(display);
    if (parsed == null) {
      setDisplay("");
      return;
    }
    setDisplay(groupInt(parsed));
  };

  return (
    <div className="w-full">
      <Input
        type="text"
        inputMode="numeric"
        dir="ltr"
        className={cn("tabular text-start", className)}
        value={display}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder="0"
        {...props}
      />
      {overflow ? (
        <p className="mt-1 text-xs font-medium text-destructive">
          این مبلغ از بیشینهٔ قابل‌نگهداری در این سامانه بزرگ‌تر است.
        </p>
      ) : words ? (
        <p className="mt-1 text-xs text-muted-foreground">{words}</p>
      ) : null}
    </div>
  );
}
