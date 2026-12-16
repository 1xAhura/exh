/**
 * Phone input with gentle pattern hints (non-blocking — see phone.ts).
 */

import * as React from "react";
import { Input } from "@/components/ui/input";
import { normalizeDigits, toPersianDigits } from "@/lib/formatters/digits";
import { phoneHint } from "@/lib/formatters/phone";

export interface PhoneInputProps
  extends Omit<React.ComponentProps<"input">, "value" | "onChange"> {
  value: string;
  onChange: (value: string) => void;
}

export function PhoneInput({ value, onChange, ...props }: PhoneInputProps) {
  const hint = phoneHint(value);
  return (
    <div className="w-full">
      <Input
        type="tel"
        inputMode="tel"
        dir="ltr"
        className="tabular text-start"
        value={value}
        onChange={(e) => {
          // Keep typed separators while typing, digits normalized silently.
          const digits = normalizeDigits(e.target.value).replace(/[^0-9-]/g, "");
          onChange(digits);
        }}
        placeholder={toPersianDigits("09123456789")}
        {...props}
      />
      {hint ? <p className="mt-1 text-xs text-warning">{hint}</p> : null}
    </div>
  );
}
