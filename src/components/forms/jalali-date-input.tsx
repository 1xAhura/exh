/**
 * Jalali (Solar Hijri) date input.
 *
 * Three auto-advancing numeric segments (year/month/day) with Jalali leap-year
 * validation. The component emits ISO Gregorian strings — the representation
 * the Rust backend uses — so no date meaning is ever lost between UI and
 * backend. A hint line shows the week-day and Gregorian equivalent.
 */

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  formatGregorianIso,
  isValidJalaliDate,
  jalaliToIso,
  persianWeekdayName,
  isoToJalali,
  jalaliMonthLength,
  todayIso,
} from "@/lib/formatters/jalali";
import { toPersianDigits } from "@/lib/formatters/digits";
import type { IsoDate } from "@/types/common";

export interface JalaliDateInputProps {
  value: IsoDate | null;
  onChange: (value: IsoDate | null) => void;
  disabled?: boolean;
  id?: string;
  className?: string;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string;
  /** Show the "today" chip and clear affordance (default true). */
  allowClear?: boolean;
}

interface Segments {
  jy: string;
  jm: string;
  jd: string;
}

const EMPTY_SEGMENTS: Segments = { jy: "", jm: "", jd: "" };

const SEGMENT_STYLE =
  "tabular text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none";

export function JalaliDateInput({
  value,
  onChange,
  disabled = false,
  id,
  className,
  allowClear = true,
  ...aria
}: JalaliDateInputProps) {
  const [segments, setSegments] = React.useState<Segments>(EMPTY_SEGMENTS);
  const [invalid, setInvalid] = React.useState(false);
  const monthRef = React.useRef<HTMLInputElement>(null);
  const dayRef = React.useRef<HTMLInputElement>(null);

  // External value -> segments (reset, prefilled defaults, detail views).
  React.useEffect(() => {
    if (value == null) {
      setSegments(EMPTY_SEGMENTS);
      setInvalid(false);
      return;
    }
    const jalali = isoToJalali(value);
    if (!jalali) return;
    setSegments({
      jy: String(jalali.jy),
      jm: String(jalali.jm),
      jd: String(jalali.jd),
    });
    setInvalid(false);
  }, [value]);

  const emit = React.useCallback(
    (next: Segments) => {
      const jy = Number(next.jy);
      const jm = Number(next.jm);
      const jd = Number(next.jd);
      const complete = next.jy !== "" && next.jm !== "" && next.jd !== "";
      if (!complete) {
        setInvalid(false);
        return;
      }
      if (!isValidJalaliDate(jy, jm, jd)) {
        setInvalid(true);
        onChange(null);
        return;
      }
      const iso = jalaliToIso(jy, jm, jd);
      setInvalid(iso == null);
      onChange(iso);
    },
    [onChange],
  );

  const update = (key: keyof Segments, raw: string, maxLen: number) => {
    const digits = raw.replace(/[^0-9]/g, "").slice(0, maxLen);
    const next = { ...segments, [key]: digits };
    setSegments(next);
    emit(next);
    return digits.length;
  };

  const invalidAria = invalid || aria["aria-invalid"] === true || aria["aria-invalid"] === "true";

  const isFilled = segments.jy !== "" && segments.jm !== "" && segments.jd !== "";

  const weekday = value != null ? persianWeekdayName(value) : null;
  const gregorian = value != null ? formatGregorianIso(value) : null;

  return (
    <div className={cn("w-full", className)}>
      <div
        className={cn(
          "flex items-center gap-1.5",
          invalidAria && "[&>*:first-child]:border-destructive [&>*:not(:first-child)]:border-destructive",
        )}
      >
        <Input
          {...aria}
          id={id}
          dir="ltr"
          inputMode="numeric"
          placeholder={toPersianDigits(1404)}
          className={cn(SEGMENT_STYLE, "w-20")}
          value={segments.jy}
          disabled={disabled}
          aria-label="سال شمسی"
          onChange={(e) => {
            const len = update("jy", e.target.value, 4);
            if (len === 4) monthRef.current?.focus();
          }}
        />
        <span className="text-muted-foreground" aria-hidden>
          /
        </span>
        <Input
          ref={monthRef}
          dir="ltr"
          inputMode="numeric"
          placeholder={toPersianDigits("01")}
          className={cn(SEGMENT_STYLE, "w-14")}
          value={segments.jm}
          disabled={disabled}
          aria-label="ماه شمسی"
          onChange={(e) => {
            const len = update("jm", e.target.value, 2);
            if (len === 2) dayRef.current?.focus();
          }}
        />
        <span className="text-muted-foreground" aria-hidden>
          /
        </span>
        <Input
          ref={dayRef}
          dir="ltr"
          inputMode="numeric"
          placeholder={toPersianDigits("01")}
          className={cn(SEGMENT_STYLE, "w-14")}
          value={segments.jd}
          disabled={disabled}
          aria-label="روز شمسی"
          onChange={(e) => update("jd", e.target.value, 2)}
        />
        {allowClear && (value != null || isFilled) && !disabled ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground"
            aria-label="پاک‌کردن تاریخ"
            onClick={() => {
              setSegments(EMPTY_SEGMENTS);
              setInvalid(false);
              onChange(null);
            }}
          >
            <X className="size-3.5" aria-hidden />
          </Button>
        ) : null}
      </div>
      <div className="mt-1 flex items-center justify-between gap-2 text-[11px] leading-relaxed">
        {invalid ? (
          <span className="font-medium text-destructive">
            تاریخ واردشده در تقویم شمسی وجود ندارد.
          </span>
        ) : value != null ? (
          <span className="text-muted-foreground">
            {weekday ? `${weekday} — ` : ""}
            {gregorian}
          </span>
        ) : (
          <span className="text-muted-foreground">تاریخ شمسی</span>
        )}
        {allowClear && !disabled && value == null ? (
          <button
            type="button"
            className="shrink-0 text-[11px] text-primary underline-offset-2 hover:underline"
            onClick={() => {
              const iso = todayIso();
              const jalali = isoToJalali(iso);
              if (!jalali) return;
              const next = {
                jy: String(jalali.jy),
                jm: String(jalali.jm),
                jd: String(jalali.jd),
              };
              setSegments(next);
              onChange(iso);
            }}
          >
            امروز
          </button>
        ) : null}
      </div>
      {value != null ? (
        <span className="sr-only">
          طول ماه برای اعتبارسنجی: {jalaliMonthLength(Number(segments.jy), Number(segments.jm))}
        </span>
      ) : null}
    </div>
  );
}
