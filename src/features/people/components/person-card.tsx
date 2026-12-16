/**
 * Person display card used in directory pages, ref pickers and contract
 * detail. All fields come straight from the backend `Person` record.
 */

import { CopyButton } from "@/components/common/copy-button";
import type { Person } from "@/services/tauri/types";
import { cn } from "@/lib/utils";

function display(value: string | null): string {
  return value && value.trim() !== "" ? value : "—";
}

export function PersonCard({
  person,
  className,
  compact = false,
}: {
  person: Person | null;
  className?: string;
  compact?: boolean;
}) {
  if (!person) {
    return (
      <p className={cn("text-sm text-muted-foreground", className)}>
        اطلاعات شخص در دسترس نیست.
      </p>
    );
  }

  const rows: Array<{ label: string; value: string; mono?: boolean }> = [
    { label: "نام پدر", value: display(person.father_name) },
    { label: "کد ملی", value: display(person.national_id), mono: true },
    { label: "محل صدور", value: display(person.place_of_issue) },
    { label: "شماره تماس", value: display(person.phone_number), mono: true },
  ];

  if (compact) {
    return (
      <div className={cn("space-y-2 rounded-md border bg-muted/30 p-3", className)}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold">{display(person.name)}</span>
          <span className="rounded bg-accent px-1.5 py-0.5 text-[11px] text-accent-foreground">
            شناسه {person.id}
          </span>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>کد ملی: {display(person.national_id)}</span>
          <span>تماس: {display(person.phone_number)}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold">{display(person.name)}</h3>
        <span className="rounded-md bg-accent px-2 py-0.5 text-xs text-accent-foreground">
          شناسه: {person.id}
        </span>
      </div>
      <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-2 border-b border-border/60 pb-2"
          >
            <dt className="shrink-0 text-xs text-muted-foreground">{row.label}</dt>
            <dd className="flex min-w-0 items-center gap-1">
              <span
                dir={row.mono ? "ltr" : undefined}
                className={cn("truncate text-sm font-medium", row.mono && "tabular")}
              >
                {row.value}
              </span>
              {row.mono && row.value !== "—" ? <CopyButton value={row.value} /> : null}
            </dd>
          </div>
        ))}
        <div className="flex items-start justify-between gap-2 border-b border-border/60 pb-2 sm:col-span-2">
          <dt className="shrink-0 text-xs text-muted-foreground">نشانی</dt>
          <dd className="min-w-0 text-sm">{display(person.address)}</dd>
        </div>
      </dl>
    </div>
  );
}
