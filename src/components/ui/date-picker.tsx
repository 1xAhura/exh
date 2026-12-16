import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import { useClickOutside } from "@/hooks/use-click-outside";
import {
  isoToJalali,
  jalaliDateNumeric,
  jalaliMonthLength,
  jalaliMonthName,
  jalaliToISO,
  jalaliWeekday,
  jalaliWeekdayNames,
  todayISO,
  todayJalali,
} from "@/utils/jalali";
import { toPersianDigits } from "@/utils/format";
import { Input } from "./input";

/**
 * Jalali date picker.
 *
 * The backend stores Gregorian ISO strings ("YYYY-MM-DD"); this control only
 * changes how dates are picked and shown. The selected value handed to forms
 * is always the exact ISO representation.
 */

const WEEKDAY_LETTERS = ["ش", "ی", "د", "س", "چ", "پ", "ج"] as const;

interface JalaliDatePickerProps {
  /** ISO string ("YYYY-MM-DD") or null for no selection. */
  value: string | null;
  onChange: (iso: string | null) => void;
  invalid?: boolean;
  disabled?: boolean;
  /** Allows clearing the field (backend field is optional). */
  clearable?: boolean;
  placeholder?: string;
  id?: string;
  className?: string;
}

interface View {
  jy: number;
  jm: number;
}

export function JalaliDatePicker({
  value,
  onChange,
  invalid,
  disabled,
  clearable = true,
  placeholder = "انتخاب تاریخ",
  id,
  className,
}: JalaliDatePickerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const today = todayJalali();
  const [view, setView] = useState<View>({ jy: today.jy, jm: today.jm });

  useClickOutside([rootRef], () => setOpen(false), open);

  const selectedJalali = value ? isoToJalali(value) : null;

  function openPanel() {
    if (disabled) return;
    const sel = value ? isoToJalali(value) : null;
    setView(sel ? { jy: sel.jy, jm: sel.jm } : { jy: today.jy, jm: today.jm });
    setOpen(true);
  }

  function moveMonth(delta: number) {
    setView((v) => {
      let jm = v.jm + delta;
      let jy = v.jy;
      if (jm > 12) {
        jm = 1;
        jy += 1;
      }
      if (jm < 1) {
        jm = 12;
        jy -= 1;
      }
      return { jy, jm };
    });
  }

  const days = jalaliMonthLength(view.jy, view.jm);
  const leadingBlanks = jalaliWeekday(view.jy, view.jm, 1);

  return (
    <div className={cn("relative", className)} ref={rootRef}>
      <button
        type="button"
        id={id}
        aria-expanded={open}
        aria-controls={panelId}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openPanel())}
        className={cn(
          "flex h-9 w-full items-center gap-2 rounded-lg border bg-surface px-3 text-sm transition-colors",
          "focus:outline-none focus:ring-2 focus:ring-brand-ring",
          invalid ? "border-danger" : "border-line-strong hover:border-ink-3/60",
          disabled && "cursor-not-allowed bg-surface-2 text-ink-3",
        )}
      >
        <CalendarDays size={15} className="shrink-0 text-ink-3" />
        <span className={cn("flex-1 text-start", !selectedJalali && "text-ink-3")}>
          {selectedJalali ? toPersianDigits(jalaliDateNumeric(selectedJalali.jy, selectedJalali.jm, selectedJalali.jd)) : placeholder}
        </span>
        {clearable && selectedJalali && (
          <span
            role="button"
            aria-label="پاک کردن تاریخ"
            className="rounded p-0.5 text-ink-3 hover:text-danger"
            onClick={(e) => {
              e.stopPropagation();
              onChange(null);
            }}
          >
            <X size={13} />
          </span>
        )}
      </button>

      {open && (
        <div
          id={panelId}
          className="absolute top-11 z-30 w-[272px] rounded-xl border border-line bg-surface p-3 shadow-pop animate-pop-in"
        >
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => moveMonth(1)}
              className="rounded-md p-1.5 text-ink-2 hover:bg-surface-2"
              aria-label="ماه بعد"
            >
              <ChevronLeft size={15} />
            </button>
            <span className="text-[13px] font-semibold text-ink">
              {jalaliMonthName(view.jm)} {toPersianDigits(view.jy)}
            </span>
            <button
              type="button"
              onClick={() => moveMonth(-1)}
              className="rounded-md p-1.5 text-ink-2 hover:bg-surface-2"
              aria-label="ماه قبل"
            >
              <ChevronRight size={15} />
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 gap-0.5">
            {WEEKDAY_LETTERS.map((d) => (
              <span key={d} className="py-1 text-center text-[11px] font-medium text-ink-3">
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5">
            {Array.from({ length: leadingBlanks }).map((_, i) => (
              <span key={`b${i}`} />
            ))}
            {Array.from({ length: days }).map((_, i) => {
              const day = i + 1;
              const isSelected =
                selectedJalali &&
                selectedJalali.jy === view.jy &&
                selectedJalali.jm === view.jm &&
                selectedJalali.jd === day;
              const isToday = today.jy === view.jy && today.jm === view.jm && today.jd === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => {
                    const iso = jalaliToISO(view.jy, view.jm, day);
                    if (iso) {
                      onChange(iso);
                      setOpen(false);
                    }
                  }}
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-lg text-[13px] transition-colors",
                    isSelected
                      ? "bg-brand font-semibold text-on-brand"
                      : "text-ink-2 hover:bg-surface-2",
                    isToday && !isSelected && "font-bold text-brand ring-1 ring-brand-ring",
                  )}
                >
                  {toPersianDigits(day)}
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-line pt-2">
            <button
              type="button"
              className="rounded-md px-2 py-1 text-xs font-medium text-brand hover:bg-brand-soft"
              onClick={() => {
                onChange(todayISO());
                setOpen(false);
              }}
            >
              امروز
            </button>
            <span className="text-[11px] text-ink-3">
              {jalaliWeekdayNames()[jalaliWeekday(today.jy, today.jm, today.jd)]}، {toPersianDigits(today.jd)} {jalaliMonthName(today.jm)} {toPersianDigits(today.jy)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

/** Small read-only date text (for displaying ISO dates inline). */
export function DateText({ iso, fallback = "—" }: { iso: string | null | undefined; fallback?: string }) {
  if (!iso) return <span className="text-ink-3">{fallback}</span>;
  const j = isoToJalali(iso);
  if (!j) return <span className="text-ink-3">{iso}</span>;
  return <span>{toPersianDigits(jalaliDateNumeric(j.jy, j.jm, j.jd))}</span>;
}

/** Styled time input bound to "HH:MM:SS" semantics. */
export function TimeInput({
  value,
  onChange,
  invalid,
  disabled,
  id,
  className,
}: {
  /** "HH:MM:SS" or null. */
  value: string | null;
  onChange: (v: string | null) => void;
  invalid?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
}) {
  return (
    <Input
      id={id}
      type="time"
      dir="ltr"
      className={cn("text-center", className)}
      value={value ? value.slice(0, 5) : ""}
      disabled={disabled}
      invalid={invalid}
      onChange={(e) => {
        const raw = e.target.value; // "HH:MM" or ""
        if (raw === "") {
          onChange(null);
        } else {
          onChange(`${raw}:00`);
        }
      }}
    />
  );
}
