/**
 * Vehicle display card with copy affordances for technical numbers.
 */

import { CopyButton } from "@/components/common/copy-button";
import { carDisplayField } from "@/features/vehicles/types/car.types";
import type { Car } from "@/services/tauri/types";
import { cn } from "@/lib/utils";

export function CarCard({
  car,
  className,
}: {
  car: Car | null;
  className?: string;
}) {
  if (!car) {
    return (
      <p className={cn("text-sm text-muted-foreground", className)}>
        اطلاعات وسیله نقلیه در دسترس نیست.
      </p>
    );
  }

  const rows: Array<{ label: string; value: string; mono?: boolean }> = [
    { label: "شماره پلاک", value: carDisplayField(car.license_plate) },
    { label: "شماره ثبت پلیس", value: carDisplayField(car.police_registration_number), mono: true },
    { label: "شماره موتور", value: carDisplayField(car.engine_number), mono: true },
    { label: "شماره شاسی", value: carDisplayField(car.chassis_number), mono: true },
    { label: "سال مدل", value: carDisplayField(car.production_year) },
    { label: "رنگ", value: carDisplayField(car.color) },
  ];

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold">
          {carDisplayField(car.vehicle_type)}
        </h3>
        <span className="rounded-md bg-accent px-2 py-0.5 text-xs text-accent-foreground">
          شناسه: {car.id}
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
                className={cn(
                  "truncate text-sm font-medium",
                  row.mono && "tabular",
                )}
              >
                {row.value}
              </span>
              {row.mono && row.value !== "—" ? (
                <CopyButton value={row.value} />
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
