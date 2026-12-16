/**
 * Plain integer input (deadlines, years...). Emits exact integers or null.
 */

import * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { normalizeDigits } from "@/lib/formatters/digits";
import { parseIntSafe } from "@/lib/formatters/number";

export interface IntegerInputProps
  extends Omit<React.ComponentProps<"input">, "value" | "onChange" | "type"> {
  value: number | null;
  onChange: (value: number | null) => void;
}

export function IntegerInput({
  value,
  onChange,
  className,
  ...props
}: IntegerInputProps) {
  const [display, setDisplay] = React.useState<string>(() =>
    value == null ? "" : String(value),
  );

  React.useEffect(() => {
    const current = display === "" ? null : parseIntSafe(display);
    if ((value ?? null) !== (current ?? null)) {
      setDisplay(value == null ? "" : String(value));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <Input
      type="text"
      inputMode="numeric"
      dir="ltr"
      className={cn("tabular text-start", className)}
      value={display}
      onChange={(e) => {
        const raw = normalizeDigits(e.target.value).replace(/[^0-9]/g, "");
        if (raw.length > 6) return;
        setDisplay(raw);
        onChange(parseIntSafe(raw));
      }}
      {...props}
    />
  );
}
