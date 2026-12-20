/**
 * Compact summary card for a person or car record — used in pickers and
 * detail views.
 */

import { Badge } from "@/components/ui/badge";
import { CarOwnershipBadge, InventoryStatusBadge } from "@/components/common/domain-badges";
import { PlateText } from "@/components/common/license-plate";
import { Identifier, MoneyText } from "./value-text";
import type { Car, Person } from "@/types/domain";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="shrink-0 text-xs text-ink-3">{label}:</span>
      <span className="min-w-0 break-words text-[13px] text-ink">{value ?? "—"}</span>
    </div>
  );
}

export function PersonSummaryCard({ person }: { person: Person }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-ink">{person.name ?? "بدون نام"}</p>
        <Badge tone="neutral">
          شناسه: <Identifier value={person.id} />
        </Badge>
      </div>
      <div className="grid gap-1.5">
        {person.father_name && <Row label="نام پدر" value={person.father_name} />}
        {person.national_id && (
          <Row label="کد ملی" value={<Identifier value={person.national_id} />} />
        )}
        {person.phone_number && (
          <Row label="تلفن" value={<Identifier value={person.phone_number} />} />
        )}
        {person.place_of_issue && <Row label="محل صدور" value={person.place_of_issue} />}
        {person.address && <Row label="نشانی" value={person.address} />}
      </div>
    </div>
  );
}

export function CarSummaryCard({ car }: { car: Car }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-ink">{car.vehicle_type ?? "خودرو"}</p>
        <Badge tone="neutral">
          شناسه: <Identifier value={car.id} />
        </Badge>
      </div>
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <CarOwnershipBadge ownership={car.ownership} />
        <InventoryStatusBadge status={car.inventory_status} />
      </div>
      <div className="grid gap-1.5">
        {car.purchase_price !== null && (
          <Row label="قیمت خرید اولیه" value={<MoneyText amount={car.purchase_price} />} />
        )}
        {car.license_plate && <Row label="پلاک" value={<PlateText value={car.license_plate} />} />}
        {car.production_year && <Row label="سال تولید" value={car.production_year} />}
        {car.color && <Row label="رنگ" value={car.color} />}
        {car.chassis_number && (
          <Row label="شماره شاسی" value={<Identifier value={car.chassis_number} />} />
        )}
        {car.engine_number && (
          <Row label="شماره موتور" value={<Identifier value={car.engine_number} />} />
        )}
        {car.police_registration_number && (
          <Row label="ثبت پلیس" value={<Identifier value={car.police_registration_number} />} />
        )}
      </div>
    </div>
  );
}
