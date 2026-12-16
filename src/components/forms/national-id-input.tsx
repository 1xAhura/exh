/**
 * Iranian national ID input with the official checksum shown as a soft
 * warning (never blocking — the backend field is a plain String).
 */

import * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { normalizeDigits } from "@/lib/formatters/digits";
import { nationalIdWarning } from "@/lib/formatters/national-id";

export interface NationalIdInputProps
  extends Omit<React.ComponentProps<"input">, "value" | "onChange"> {
  value: string;
  onChange: (value: string) => void;
}

export function NationalIdInput({
  value,
  onChange,
  className,
  ...props
}: NationalIdInputProps) {
  const warning = nationalIdWarning(value);
  return (
    <div className="w-full">
      <Input
        type="text"
        inputMode="numeric"
        dir="ltr"
        className={cn("tabular text-start", className)}
        value={value}
        onChange={(e) => {
          // Normalize Persian/Arabic digits; keep length honest (no silent cut).
          const digits = normalizeDigits(e.target.value).replace(/[^0-9]/g, "");
          onChange(digits);
        }}
        placeholder="0012345678"
        {...props}
      />
      {warning ? (
        <p className="mt-1 text-xs text-warning">{warning}</p>
      ) : null}
    </div>
  );
}
