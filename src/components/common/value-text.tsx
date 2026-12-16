/**
 * Small cross-feature display atoms for backend values.
 */

import { formatRial } from "@/utils/format";
import { DateText } from "@/components/ui/date-picker";

/** Rial amount with Persian digits and grouping; null/invalid -> dash. */
export function MoneyText({ amount, className }: { amount: number | null | undefined; className?: string }) {
  if (amount === null || amount === undefined) {
    return <span className={className}>—</span>;
  }
  return <span className={className}>{formatRial(amount)}</span>;
}

/** Gregorian-ISO backend date shown as Jalali; null -> dash. */
export function BackendDate({ iso, fallback }: { iso: string | null | undefined; fallback?: string }) {
  return <DateText iso={iso} fallback={fallback} />;
}

/** Latin-digit identifier kept in an isolated LTR run inside RTL text. */
export function Identifier({ value, className }: { value: string | number | null | undefined; className?: string }) {
  if (value === null || value === undefined || value === "") return <span>—</span>;
  return <span dir="ltr" className={className} style={{ unicodeBidi: "isolate" }}>{String(value)}</span>;
}
