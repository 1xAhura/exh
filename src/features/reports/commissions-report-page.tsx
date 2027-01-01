import { HandCoins, Printer, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { BackendDate, Identifier, MoneyText } from "@/components/common/value-text";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { JalaliDatePicker } from "@/components/ui/date-picker";
import { PageHeader } from "@/components/ui/page-header";
import { Table, TableSkeleton, TBody, TableWrap, TD, TH, THead, TR } from "@/components/ui/table";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useReceivedCommissions } from "@/hooks/use-contracts";
import { formatDate, formatDateLong, formatNumber, formatRial, toPersianDigits } from "@/utils/format";
import { sumAmounts } from "@/utils/integer";
import { currentMonthRange, todayISO } from "@/utils/jalali";

/**
 * Received commissions report — the commissions of settled contracts over a
 * selected date range with its total, filtered client-side over
 * get_received_commissions (backend dates are ISO strings, so ordering
 * comparisons are exact). Printing uses the webview's print flow; the
 * .print-area class confines the printout to the report block including
 * the selected range.
 */
export function CommissionsReportPage() {
  const { data, isPending, error, refetch } = useReceivedCommissions();
  const [range, setRange] = useState(currentMonthRange);

  const invalidRange = range.start !== null && range.end !== null && range.start > range.end;

  const rangeText =
    range.start === null && range.end === null
      ? "همه کمیسیون‌ها"
      : `از ${range.start ? formatDate(range.start) : "ابتدا"} تا ${range.end ? formatDate(range.end) : "امروز"}`;

  const filtered = useMemo(() => {
    if (!data) return [];
    // Newest first; identifier breaks ties within one contract date.
    return [...data]
      .sort((a, b) => {
        if (a.date !== b.date) return a.date < b.date ? 1 : -1;
        return b.contract_id - a.contract_id;
      })
      .filter((commission) => {
        if (range.start !== null && commission.date < range.start) return false;
        if (range.end !== null && commission.date > range.end) return false;
        return true;
      });
  }, [data, range]);

  const total = filtered.length > 0 ? sumAmounts(filtered.map((commission) => commission.commission_amount)) : 0;

  return (
    <>
      <PageHeader
        title="گزارش کمیسیون‌های دریافتی"
        description="کمیسیون قراردادهای تسویه‌شده در بازه تاریخ انتخابی، به‌همراه جمع کمیسیون همان بازه. قراردادهایی که تسویه نشده‌اند یا درصد کمیسیون ندارند در این گزارش نمی‌آیند."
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
          <h2 className="text-base font-bold text-ink">گزارش کمیسیون‌های دریافتی</h2>
          <p className="mt-1 text-xs text-ink-3">
            بازه گزارش: {rangeText} — تاریخ تهیه: {formatDateLong(todayISO())}
          </p>
        </div>

        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Card className="px-4 py-3.5">
            <p className="text-xs text-ink-3">تعداد کمیسیون‌های بازه</p>
            <p className="mt-1.5 text-sm font-bold text-ink">{formatNumber(filtered.length)} مورد</p>
          </Card>
          <Card className="px-4 py-3.5">
            <p className="text-xs text-ink-3">جمع کمیسیون‌های بازه</p>
            <p className="mt-1.5 text-sm font-bold text-brand">{formatRial(total)}</p>
          </Card>
        </div>

        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <HandCoins size={16} className="text-ink-3" />
              کمیسیون‌های بازه
              <span className="text-xs font-normal text-ink-3">({toPersianDigits(filtered.length)} مورد)</span>
            </div>
            <span className="text-xs text-ink-3">بازه: {rangeText}</span>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-4 py-3 print:hidden">
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-full sm:w-44">
                <p className="mb-1.5 text-xs text-ink-3">از تاریخ</p>
                <JalaliDatePicker
                  value={range.start}
                  onChange={(iso) => setRange((current) => ({ ...current, start: iso }))}
                  placeholder="ابتدا"
                />
              </div>
              <div className="w-full sm:w-44">
                <p className="mb-1.5 text-xs text-ink-3">تا تاریخ</p>
                <JalaliDatePicker
                  value={range.end}
                  onChange={(iso) => setRange((current) => ({ ...current, end: iso }))}
                  placeholder="امروز"
                />
              </div>
              <Button variant="secondary" onClick={() => setRange(currentMonthRange())}>
                <RotateCcw size={14} />
                بازنشانی
              </Button>
            </div>
            <p className="text-xs text-ink-3">با تغییر بازه، گزارش بی‌درنگ به‌روزرسانی می‌شود.</p>
          </div>

          {invalidRange && (
            <div className="border-b border-line bg-warning-soft px-4 py-2.5 text-xs text-warning">
              تاریخ شروع بعد از تاریخ پایان است؛ لطفاً بازه را اصلاح کنید.
            </div>
          )}

          {isPending ? (
            <TableWrap className="px-2 pb-2">
              <Table>
                <THead>
                  <TR>
                    <TH>شناسه قرارداد</TH>
                    <TH>فروشنده</TH>
                    <TH>خریدار</TH>
                    <TH>نوع خودرو</TH>
                    <TH>مبلغ قرارداد</TH>
                    <TH>درصد</TH>
                    <TH>کمیسیون</TH>
                    <TH align="end">تاریخ قرارداد</TH>
                  </TR>
                </THead>
                <TableSkeleton rows={3} cols={8} />
              </Table>
            </TableWrap>
          ) : error ? (
            <ErrorState message={error.message} onRetry={() => refetch()} />
          ) : !data || data.length === 0 ? (
            <EmptyState
              icon={HandCoins}
              title="کمیسیونی برای نمایش نیست"
              description="قراردادهایی که به‌عنوان «تسویه‌شده» علامت خورده‌اند و درصد کمیسیون دارند، در این گزارش دیده می‌شوند."
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={HandCoins}
              title={invalidRange ? "گزارشی برای نمایش نیست" : "در این بازه کمیسیونی دریافت نشده است"}
              description="بازه تاریخ را تغییر دهید تا کمیسیون‌های آن نمایش داده شود."
            />
          ) : (
            <TableWrap className="px-2 pb-2">
              <Table>
                <THead>
                  <TR>
                    <TH>شناسه قرارداد</TH>
                    <TH>فروشنده</TH>
                    <TH>خریدار</TH>
                    <TH>نوع خودرو</TH>
                    <TH>مبلغ قرارداد</TH>
                    <TH>درصد</TH>
                    <TH>کمیسیون</TH>
                    <TH align="end">تاریخ قرارداد</TH>
                  </TR>
                </THead>
                <TBody>
                  {filtered.map((commission) => (
                    <TR key={commission.contract_id}>
                      <TD className="text-ink-3"><Identifier value={commission.contract_id} /></TD>
                      <TD className="font-medium text-ink">{commission.seller_name ?? "—"}</TD>
                      <TD className="font-medium text-ink">{commission.buyer_name ?? "—"}</TD>
                      <TD>{commission.vehicle_type ?? "—"}</TD>
                      <TD><MoneyText amount={commission.contract_price} /></TD>
                      <TD>{toPersianDigits(commission.commission_percent)}%</TD>
                      <TD><MoneyText amount={commission.commission_amount} className="font-medium text-ink" /></TD>
                      <TD align="end"><BackendDate iso={commission.date} /></TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </TableWrap>
          )}
        </Card>
      </div>
    </>
  );
}
