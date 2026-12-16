/**
 * Time input (HH:MM, 24-hour). Emits "HH:MM"; the payload mapper converts it
 * to "HH:MM:SS" for chrono `NaiveTime` deserialization.
 */

import * as React from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { toPersianDigits } from "@/lib/formatters/digits";

export interface TimeInputProps {
  value: string | null; // "HH:MM" or null
  onChange: (value: string | null) => void;
  disabled?: boolean;
  id?: string;
  className?: string;
  "aria-invalid"?: boolean | "true" | "false";
}

const HHMM = /^([01]?\d|2[0-3]):([0-5]?\d)$/;

export function TimeInput({
  value,
  onChange,
  disabled = false,
  id,
  className,
  ...aria
}: TimeInputProps) {
  const [hour, setHour] = React.useState("");
  const [minute, setMinute] = React.useState("");
  const [invalid, setInvalid] = React.useState(false);
  const minuteRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (value == null) {
      setHour("");
      setMinute("");
      setInvalid(false);
      return;
    }
    const match = HHMM.exec(value);
    if (!match) return;
    setHour(match[1].padStart(2, "0"));
    setMinute(match[2].padStart(2, "0"));
    setInvalid(false);
  }, [value]);

  const emit = React.useCallback(
    (nextHour: string, nextMinute: string) => {
      if (nextHour === "" && nextMinute === "") {
        setInvalid(false);
        onChange(null);
        return;
      }
      if (nextHour === "" || nextMinute === "") return; // still typing
      const h = Number(nextHour);
      const m = Number(nextMinute);
      if (!Number.isInteger(h) || !Number.isInteger(m) || h > 23 || m > 59) {
        setInvalid(true);
        onChange(null);
        return;
      }
      setInvalid(false);
      onChange(`${nextHour.padStart(2, "0")}:${nextMinute.padStart(2, "0")}`);
    },
    [onChange],
  );

  const invalidAria = invalid || aria["aria-invalid"] === true || aria["aria-invalid"] === "true";

  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-center gap-1.5">
        <Input
          aria-invalid={invalidAria}
          {...aria}
          id={id}
          dir="ltr"
          inputMode="numeric"
          placeholder={toPersianDigits("00")}
          className="tabular w-16 text-center"
          value={hour}
          disabled={disabled}
          aria-label="ساعت"
          onChange={(e) => {
            const digits = e.target.value.replace(/[^0-9]/g, "").slice(0, 2);
            setHour(digits);
            emit(digits, minute);
            if (digits.length === 2) minuteRef.current?.focus();
          }}
        />
        <span className="text-muted-foreground" aria-hidden>
          :
        </span>
        <Input
          ref={minuteRef}
          dir="ltr"
          inputMode="numeric"
          placeholder={toPersianDigits("00")}
          className="tabular w-16 text-center"
          value={minute}
          disabled={disabled}
          aria-label="دقیقه"
          onChange={(e) => {
            const digits = e.target.value.replace(/[^0-9]/g, "").slice(0, 2);
            setMinute(digits);
            emit(hour, digits);
          }}
        />
      </div>
      {invalid ? (
        <p className="mt-1 text-xs font-medium text-destructive">
          ساعت را به‌صورت ۲۴ساعته وارد کنید (مثال: ۰۹:۳۰).
        </p>
      ) : (
        <p className="mt-1 text-[11px] text-muted-foreground">
          ساعت تحویل (اختیاری)
        </p>
      )}
    </div>
  );
}
