import { CarFront, Info, Plus, Search } from "lucide-react";
import { useState } from "react";
import { Identifier } from "@/components/common/value-text";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Table, TBody, TableWrap, TD, TH, THead, TR } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/states";
import { CarDetailDialog } from "./car-detail-dialog";
import { CarFormDrawer } from "./car-form-drawer";
import { useCarLookup, useKnownCars } from "@/hooks/use-cars";
import { toPersianDigits } from "@/utils/format";
import { toastError, toastInfo, toastSuccess } from "@/stores/toast-store";

/**
 * Vehicles section — same session-scoped pattern as People, because the
 * backend only supports create and get-by-id for cars.
 */
export function VehiclesPage() {
  const cars = useKnownCars();
  const lookup = useCarLookup();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [lookupValue, setLookupValue] = useState("");
  const [lookupBusy, setLookupBusy] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = cars.filter((c) => {
    const q = search.trim();
    if (!q) return true;
    return [c.vehicle_type, c.license_plate, c.chassis_number, c.engine_number, c.production_year]
      .filter(Boolean)
      .some((v) => String(v).includes(q));
  });

  async function runLookup() {
    const id = Number(lookupValue.replace(/\D/g, ""));
    if (!id || lookupBusy) return;
    setLookupBusy(true);
    try {
      const car = await lookup(id);
      toastSuccess("خودرو یافت شد", car.vehicle_type ?? undefined);
      setLookupValue("");
    } catch (error) {
      toastError((error as Error).message);
    } finally {
      setLookupBusy(false);
    }
  }

  function notifyScope() {
    toastInfo(
      "فهرست کامل خودروها در دسترس نیست",
      "نسخه فعلی هسته برنامه فهرست کامل خودروها را ارائه نمی‌کند؛ خودروهایی که در این نشست ثبت یا فراخوانی شده‌اند نمایش داده می‌شوند.",
    );
  }

  return (
    <>
      <PageHeader
        title="خودروها"
        description="ثبت خودروهای مورد معامله و مراجعه به مشخصات آن‌ها."
        actions={
          <Button onClick={() => setDrawerOpen(true)}>
            <Plus size={16} />
            ثبت خودرو
          </Button>
        }
      />

      <Card className="mb-5">
        <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-end">
          <Field label="بازیابی با شناسه" htmlFor="car-lookup" className="w-full sm:w-44">
            <Input
              id="car-lookup"
              dir="ltr"
              className="text-end"
              inputMode="numeric"
              placeholder="مثلاً ۲"
              value={lookupValue}
              onChange={(e) => setLookupValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") runLookup();
              }}
            />
          </Field>
          <p className="flex-1 pb-1 text-xs leading-5 text-ink-3">
            شناسه خودرویی که هنگام ثبت دریافت کرده‌اید را وارد کنید تا مشخصات از هسته برنامه بازخوانی شود.
          </p>
          <Button variant="secondary" onClick={runLookup} loading={lookupBusy} className="h-9 self-end">
            <Search size={15} />
            بازیابی
          </Button>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <CarFront size={16} className="text-ink-3" />
            خودروهای این نشست
            <span className="text-xs font-normal text-ink-3">({toPersianDigits(filtered.length)} مورد)</span>
          </div>
          <button
            onClick={notifyScope}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink-2"
          >
            <Info size={13} />
            محدوده فهرست
          </button>
        </div>

        {cars.length > 0 && (
          <div className="px-4 pt-3">
            <Input
              placeholder="جست‌وجو در نوع، پلاک یا شماره شاسی…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-xs"
            />
          </div>
        )}

        {cars.length === 0 ? (
          <EmptyState
            icon={CarFront}
            title="هنوز خودرویی ثبت نشده است"
            description="برای شروع، مشخصات خودرو را ثبت کنید تا در قراردادها قابل انتخاب باشد."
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
                  <TH align="end">عملیات</TH>
                </TR>
              </THead>
              <TBody>
                {filtered.map((car) => (
                  <TR key={car.id} onClick={() => setDetailId(car.id)}>
                    <TD className="text-ink-3">
                      <Identifier value={car.id} />
                    </TD>
                    <TD className="font-medium text-ink">{car.vehicle_type ?? "—"}</TD>
                    <TD>{car.license_plate ?? "—"}</TD>
                    <TD>{car.production_year ?? "—"}</TD>
                    <TD>{car.color ?? "—"}</TD>
                    <TD align="end">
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
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </TableWrap>
        )}
      </Card>

      <CarFormDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
      <CarDetailDialog carId={detailId} onOpenChange={() => setDetailId(null)} />
    </>
  );
}
