import { Printer, Warehouse } from "lucide-react";
import { useMemo } from "react";
import { CarOwnershipBadge } from "@/components/common/domain-badges";
import { PlateText } from "@/components/common/license-plate";
import { Identifier, MoneyText } from "@/components/common/value-text";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Table, TableSkeleton, TBody, TableWrap, TD, TH, THead, TR } from "@/components/ui/table";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useInventoryCars } from "@/hooks/use-cars";
import { formatDateLong, formatNumber, formatRial, toPersianDigits } from "@/utils/format";
import { sumAmounts } from "@/utils/integer";
import { todayISO } from "@/utils/jalali";

/**
 * Inventory report — every car the backend still counts as InStock
 * (get_inventory_cars), with its initial purchase price and the total
 * value of the current sale inventory. Printing uses the webview's print
 * flow; the .print-area class confines the printout to the report block.
 */
export function InventoryReportPage() {
  const { data, isPending, error, refetch } = useInventoryCars();

  const cars = useMemo(() => [...(data ?? [])].sort((a, b) => b.id - a.id), [data]);

  const stats = useMemo(() => {
    if (!data) return null;
    const priced = data.filter((car) => car.purchase_price !== null);
    return {
      count: data.length,
      owned: data.filter((car) => car.ownership === "Owned").length,
      consigned: data.filter((car) => car.ownership === "Consigned").length,
      withoutPrice: data.length - priced.length,
      totalValue: sumAmounts(priced.map((car) => car.purchase_price as number)),
    };
  }, [data]);

  return (
    <>
      <PageHeader
        title="گزارش موجودی نمایشگاه"
        description="مرور خودروهای موجود برای فروش، به‌همراه قیمت خرید اولیه و جمع ارزش موجودی فعلی. خودروهای فروخته‌شده در این گزارش نمی‌آیند."
        className="print:hidden"
        actions={
          <Button onClick={() => window.print()}>
            <Printer size={15} />
            چاپ
          </Button>
        }
      />

      <div className="print-area">
        <div className="mb-4 hidden print:block">
          <h2 className="text-base font-bold text-ink">گزارش موجودی نمایشگاه</h2>
          <p className="mt-1 text-xs text-ink-3">تاریخ تهیه: {formatDateLong(todayISO())}</p>
        </div>

        {stats && (
          <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Card className="px-4 py-3.5">
              <p className="text-xs text-ink-3">تعداد خودروهای موجود</p>
              <p className="mt-1.5 text-sm font-bold text-ink">{formatNumber(stats.count)} خودرو</p>
            </Card>
            <Card className="px-4 py-3.5">
              <p className="text-xs text-ink-3">مجموع قیمت خرید خودروهای موجود</p>
              <p className="mt-1.5 text-sm font-bold text-brand">{formatRial(stats.totalValue)}</p>
            </Card>
            <Card className="px-4 py-3.5">
              <p className="text-xs text-ink-3">ترکیب مالکیت</p>
              <p className="mt-1.5 text-sm font-bold text-ink">
                متعلق به نمایشگاه: {toPersianDigits(stats.owned)} / امانی: {toPersianDigits(stats.consigned)}
              </p>
            </Card>
          </div>
        )}

        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Warehouse size={16} className="text-ink-3" />
              خودروهای موجود
              {stats && <span className="text-xs font-normal text-ink-3">({toPersianDigits(stats.count)} مورد)</span>}
            </div>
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
                    <TH>مالکیت</TH>
                    <TH align="center">قیمت خرید</TH>
                  </TR>
                </THead>
                <TableSkeleton rows={4} cols={7} />
              </Table>
            </TableWrap>
          ) : error ? (
            <ErrorState message={error.message} onRetry={() => refetch()} />
          ) : cars.length === 0 ? (
            <EmptyState
              icon={Warehouse}
              title="خودرویی در موجودی فروش نیست"
              description="خودروها پس از ثبت با وضعیت «موجود برای فروش» در این گزارش دیده می‌شوند."
            />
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
                    <TH>مالکیت</TH>
                    <TH align="center">قیمت خرید</TH>
                  </TR>
                </THead>
                <TBody>
                  {cars.map((car) => (
                    <TR key={car.id}>
                      <TD className="text-ink-3"><Identifier value={car.id} /></TD>
                      <TD className="font-medium text-ink">{car.vehicle_type ?? "—"}</TD>
                      <TD><PlateText value={car.license_plate} /></TD>
                      <TD>{car.production_year ?? "—"}</TD>
                      <TD>{car.color ?? "—"}</TD>
                      <TD><CarOwnershipBadge ownership={car.ownership} /></TD>
                      <TD align="center"><MoneyText amount={car.purchase_price} className="font-medium text-ink" /></TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </TableWrap>
          )}

          {stats && stats.withoutPrice > 0 && (
            <div className="border-t border-line px-4 py-2.5 text-xs text-ink-3">
              برای {toPersianDigits(stats.withoutPrice)} خودرو قیمت خرید ثبت نشده و در جمع ارزش لحاظ نشده است.
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
