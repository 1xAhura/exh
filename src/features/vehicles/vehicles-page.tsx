import { CarFront, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { CarOwnershipBadge, InventoryStatusBadge } from "@/components/common/domain-badges";
import { PlateText } from "@/components/common/license-plate";
import { Identifier } from "@/components/common/value-text";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Table, TableSkeleton, TBody, TableWrap, TD, TH, THead, TR } from "@/components/ui/table";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { CarDetailDialog } from "./car-detail-dialog";
import { CarFormDrawer } from "./car-form-drawer";
import { useCars, useDeleteCar, useOwnedCars } from "@/hooks/use-cars";
import { toLatinDigits, toPersianDigits } from "@/utils/format";
import { cn } from "@/utils/cn";
import type { Car, CarSummary } from "@/types/domain";

/**
 * Vehicle inventory — backed by list_cars. Search and the ownership/status
 * filters run client-side over the loaded summaries; details, editing and
 * deletion go through get_car / update_car / delete_car, while ownership and
 * inventory status also change through their dedicated update commands.
 */

/** Listing filter — mirrors the CarOwnership / InventoryStatus enums. */
type VehicleFilter = "All" | "Owned" | "Consigned" | "InStock" | "Sold";

const VEHICLE_FILTERS: ReadonlyArray<{ key: VehicleFilter; label: string }> = [
  { key: "All", label: "همه" },
  { key: "Owned", label: "متعلق به نمایشگاه" },
  { key: "Consigned", label: "امانی" },
  { key: "InStock", label: "موجود برای فروش" },
  { key: "Sold", label: "فروخته‌شده" },
];
export function VehiclesPage() {
  const { data, isPending, error, refetch } = useCars();
  const deleteCar = useDeleteCar();
  const [drawerOpen, setDrawerOpen] = useState(false);
  /** Full record handed over from the detail dialog for editing. */
  const [editCar, setEditCar] = useState<Car | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CarSummary | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<VehicleFilter>("All");
  /** Dealership assets — Owned cars still InStock (get_owned_cars). */
  const { data: ownedAssets } = useOwnedCars();

  /** Per-filter counts for the filter pills. */
  const counts = useMemo(() => {
    const c: Record<VehicleFilter, number> = { All: 0, Owned: 0, Consigned: 0, InStock: 0, Sold: 0 };
    for (const car of data ?? []) {
      c.All++;
      if (car.ownership === "Owned") c.Owned++;
      else c.Consigned++;
      if (car.inventory_status === "InStock") c.InStock++;
      else c.Sold++;
    }
    return c;
  }, [data]);

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.trim();
    return [...data]
      .sort((a, b) => b.id - a.id)
      .filter((c) => {
        if (filter === "Owned" && c.ownership !== "Owned") return false;
        if (filter === "Consigned" && c.ownership !== "Consigned") return false;
        if (filter === "InStock" && c.inventory_status !== "InStock") return false;
        if (filter === "Sold" && c.inventory_status !== "Sold") return false;
        if (!q) return true;
        // Plate digits may be searched in Persian or Latin digits.
        return [c.vehicle_type, c.license_plate, c.production_year, c.color]
          .filter(Boolean)
          .some((v) => toLatinDigits(String(v)).includes(toLatinDigits(q)));
      });
  }, [data, search, filter]);

  return (
    <>
      <PageHeader
        title="خودروها"
        description="فهرست کامل خودروهای ثبت‌شده در هسته برنامه؛ موجودی معاملات نمایشگاه. خودروهای امانی برای فروش موجودند اما دارایی نمایشگاه به شمار نمی‌آیند."
        actions={
          <Button onClick={() => setDrawerOpen(true)}>
            <Plus size={16} />
            ثبت خودرو
          </Button>
        }
      />

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="flex flex-1 items-center gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <CarFront size={16} className="text-ink-3" />
              <span className="hidden md:inline">خودروها</span>
              {data && <span className="text-xs font-normal text-ink-3">({toPersianDigits(data.length)} مورد)</span>}
            </div>
            <Input
              placeholder="جست‌وجو در نوع، پلاک، سال یا رنگ…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-[260px]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {VEHICLE_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                  filter === f.key
                    ? "border-brand bg-brand-soft text-brand-on-soft"
                    : "border-line text-ink-2 hover:border-ink-3/50",
                )}
              >
                {f.label} ({toPersianDigits(counts[f.key])})
              </button>
            ))}
          </div>
          {ownedAssets && (
            <span
              className="text-xs font-medium text-brand"
              title="خودروهای متعلق به نمایشگاه که هنوز فروخته نشده‌اند"
            >
              دارایی فعلی نمایشگاه: {toPersianDigits(ownedAssets.length)} خودرو
            </span>
          )}
        </div>

        {isPending ? (
          <TableWrap className="px-2 pb-2">
            <Table>
              <THead>
                <TR>
                  <TH>شناسه</TH>
                  <TH>نوع خودرو</TH>
                  <TH>پلاک</TH>
                  <TH>سال تولید</TH>
                  <TH>رنگ</TH>
                  <TH>وضعیت</TH>
                  <TH align="end">عملیات</TH>
                </TR>
              </THead>
              <TableSkeleton rows={4} cols={7} />
            </Table>
          </TableWrap>
        ) : error ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : !data || data.length === 0 ? (
          <EmptyState
            icon={CarFront}
            title="هنوز خودرویی ثبت نشده است"
            description="مشخصات خودرو را ثبت کنید تا در قراردادها قابل انتخاب باشد."
            action={<Button onClick={() => setDrawerOpen(true)}><Plus size={16} />ثبت خودرو</Button>}
          />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Search} title="نتیجه‌ای یافت نشد" description="عبارت جست‌وجو را تغییر دهید." />
        ) : (
          <TableWrap className="px-2 pb-2">
            <Table>
              <THead>
                <TR>
                  <TH>شناسه</TH>
                  <TH>نوع خودرو</TH>
                  <TH>پلاک</TH>
                  <TH>سال تولید</TH>
                  <TH>رنگ</TH>
                  <TH>وضعیت</TH>
                  <TH align="end">عملیات</TH>
                </TR>
              </THead>
              <TBody>
                {filtered.map((car) => (
                  <TR key={car.id} onClick={() => setDetailId(car.id)} title="مشاهده جزئیات خودرو">
                    <TD className="text-ink-3">
                      <Identifier value={car.id} />
                    </TD>
                    <TD className="font-medium text-ink">{car.vehicle_type ?? "—"}</TD>
                    <TD><PlateText value={car.license_plate} /></TD>
                    <TD>{car.production_year ?? "—"}</TD>
                    <TD>{car.color ?? "—"}</TD>
                    <TD>
                      <div className="flex flex-wrap items-center gap-1">
                        <CarOwnershipBadge ownership={car.ownership} />
                        <InventoryStatusBadge status={car.inventory_status} />
                      </div>
                    </TD>
                    <TD align="end">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailId(car.id);
                          }}
                        >
                          مشاهده
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="حذف خودرو"
                          title="حذف خودرو"
                          className="text-ink-3 hover:bg-danger-soft hover:text-danger"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(car);
                          }}
                        >
                          <Trash2 size={15} />
                        </Button>
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </TableWrap>
        )}
        {data && data.length > 0 && (
          <div className="border-t border-line px-4 py-2.5 text-xs text-ink-3">
            برای مشاهده جزئیات، ویرایش یا حذف، از کلیک روی ردیف استفاده کنید.
          </div>
        )}
      </Card>

      {/* Create + edit share one drawer (edit receives the full record). */}
      <CarFormDrawer
        key={editCar ? `edit-${editCar.id}` : "create"}
        open={drawerOpen || editCar !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDrawerOpen(false);
            setEditCar(null);
          }
        }}
        car={editCar}
        onCreated={() => setDrawerOpen(false)}
      />

      <CarDetailDialog
        carId={detailId}
        onOpenChange={(open) => {
          if (!open) setDetailId(null);
        }}
        onEdit={(car) => {
          setDetailId(null);
          setEditCar(car);
        }}
        onDelete={(car) => {
          setDetailId(null);
          setDeleteTarget(car);
        }}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="حذف خودرو"
        message={
          deleteTarget && (
            <>
              خودرو «{deleteTarget.vehicle_type ?? "بدون مشخصات"}» با شناسه <Identifier value={deleteTarget.id} /> از هسته
              برنامه حذف شود؟ این عملیات بازگشت‌پذیر نیست. اگر این خودرو در قراردادی مورد معامله باشد، آن قرارداد دیگر
              قابل نمایش نخواهد بود.
            </>
          )
        }
        confirmLabel="حذف خودرو"
        loading={deleteCar.isPending}
        onConfirm={() => {
          if (deleteTarget) {
            deleteCar.mutate(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </>
  );
}
