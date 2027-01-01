import { Printer, Receipt, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { BackendDate, Identifier, MoneyText } from "@/components/common/value-text";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { JalaliDatePicker } from "@/components/ui/date-picker";
import { PageHeader } from "@/components/ui/page-header";
import { Table, TableSkeleton, TBody, TableWrap, TD, TH, THead, TR } from "@/components/ui/table";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useOperatingExpenses } from "@/hooks/use-operating-expenses";
import { formatDate, formatDateLong, formatNumber, formatRial, toPersianDigits } from "@/utils/format";
import { sumAmounts } from "@/utils/integer";
import { jalaliMonthLength, jalaliToISO, todayISO, todayJalali } from "@/utils/jalali";

/** Default report range: the current Jalali month, from its first to its last day. */
function currentMonthRange(): { start: string | null; end: string | null } {
  const today = todayJalali();
  return {
    start: jalaliToISO(today.jy, today.jm, 1),
    end: jalaliToISO(today.jy, today.jm, jalaliMonthLength(today.jy, today.jm)),
  };
}

/**
 * Operating expenses report — the recorded expenses of a selected date
 * range with its total, filtered client-side over list_operating_expenses
 * (backend dates are ISO strings, so ordering comparisons are exact).
 * Printing uses the webview's print flow; the .print-area class confines
 * the printout to the report block including the selected range.
 */
export function ExpensesReportPage() {
  const { data, isPending, error, refetch } = useOperatingExpenses();
  const [range, setRange] = useState(currentMonthRange);

  const invalidRange = range.start !== null && range.end !== null && range.start > range.end;

  const rangeText =
    range.start === null && range.end === null
      ? "همه هزینه‌ها"
      : `از ${range.start ? formatDate(range.start) : "ابتدا"} تا ${range.end ? formatDate(range.end) : "امروز"}`;

  const filtered = useMemo(() => {
    if (!data) return [];
    const bounded = range.start !== null || range.end !== null;
    const rows = data.filter((expense) => {
      if (expense.date === null) return !bounded;
      if (range.start !== null && expense.date < range.start) return false;
      if (range.end !== null && expense.date > range.end) return false;
      return true;
    });
    // Newest first; expenses without a date (shown only with no range) go last.
    return rows.sort((a, b) => {
      const aDate = a.date ?? "";
      const bDate = b.date ?? "";
      if (aDate !== bDate) return aDate > bDate ? -1 : 1;
      return b.id - a.id;
    });
  }, [data, range]);

  const total = filtered.length > 0 ? sumAmounts(filtered.map((expense) => expense.price)) : 0;

  const undatedCount = data ? data.filter((expense) => expense.date === null).length : 0;

  return (
    <>
      <PageHeader
        title="گزارش هزینه‌های جاری"
        description="هزینه‌های ثبت‌شده در بازه تاریخ انتخابی، به‌همراه جمع هزینه‌های همان بازه."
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
          <h2 className="text-base font-bold text-ink">گزارش هزینه‌های جاری</h2>
          <p className="mt-1 text-xs text-ink-3">
            بازه گزارش: {rangeText} — تاریخ تهیه: {formatDateLong(todayISO())}
          </p>
        </div>

        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Card className="px-4 py-3.5">
            <p className="text-xs text-ink-3">تعداد هزینه‌های بازه</p>
            <p className="mt-1.5 text-sm font-bold text-ink">{formatNumber(filtered.length)} مورد</p>
          </Card>
          <Card className="px-4 py-3.5">
            <p className="text-xs text-ink-3">جمع هزینه‌های بازه</p>
            <p className="mt-1.5 text-sm font-bold text-warning">{formatRial(total)}</p>
          </Card>
        </div>

        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Receipt size={16} className="text-ink-3" />
              هزینه‌های بازه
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
                    <TH>شناسه</TH>
                    <TH>شرح</TH>
                    <TH>مبلغ</TH>
                    <TH align="end">تاریخ</TH>
                  </TR>
                </THead>
                <TableSkeleton rows={3} cols={4} />
              </Table>
            </TableWrap>
          ) : error ? (
            <ErrorState message={error.message} onRetry={() => refetch()} />
          ) : !data || data.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="هنوز هزینه‌ای ثبت نشده است"
              description="هزینه‌های جاری نمایشگاه مانند روغن موتور، کارگر یا اجاره را در صفحه هزینه‌های جاری ثبت کنید."
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title={invalidRange ? "گزارشی برای نمایش نیست" : "در این بازه هزینه‌ای ثبت نشده است"}
              description="بازه تاریخ را تغییر دهید تا هزینه‌های آن نمایش داده شود."
            />
          ) : (
            <TableWrap className="px-2 pb-2">
              <Table>
                <THead>
                  <TR>
                    <TH>شناسه</TH>
                    <TH>شرح</TH>
                    <TH>مبلغ</TH>
                    <TH align="end">تاریخ</TH>
                  </TR>
                </THead>
                <TBody>
                  {filtered.map((expense) => (
                    <TR key={expense.id}>
                      <TD className="text-ink-3"><Identifier value={expense.id} /></TD>
                      <TD className="max-w-[380px] truncate text-ink">{expense.description ?? "—"}</TD>
                      <TD><MoneyText amount={expense.price} className="font-medium text-ink" /></TD>
                      <TD align="end"><BackendDate iso={expense.date} /></TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </TableWrap>
          )}

          {undatedCount > 0 && (range.start !== null || range.end !== null) && (
            <div className="border-t border-line px-4 py-2.5 text-xs text-ink-3">
              {toPersianDigits(undatedCount)} هزینه بدون تاریخ ثبت‌شده، در این بازه محاسبه نشده است.
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
