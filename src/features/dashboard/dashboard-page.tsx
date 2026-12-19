import { Banknote, CarFront, Coins, FileText, Plus, TrendingUp, Users, Wallet, Receipt } from "lucide-react";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ContractStatusBadge } from "@/components/common/domain-badges";
import { MoneyText } from "@/components/common/value-text";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Table, TBody, TableWrap, TD, TH, THead, TR } from "@/components/ui/table";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useContracts, useDealershipProfitSummary } from "@/hooks/use-contracts";
import { useCars } from "@/hooks/use-cars";
import { usePeople } from "@/hooks/use-people";
import { usePayments } from "@/hooks/use-payments";
import { paymentState } from "@/utils/payment-state";
import { cn } from "@/utils/cn";
import { formatDateLong, formatRialSigned, toPersianDigits } from "@/utils/format";
import { sumAmounts } from "@/utils/integer";
import { isoToJalali, jalaliMonthName, todayISO } from "@/utils/jalali";
import { Identifier } from "@/components/common/value-text";
import type { ContractSummary } from "@/types/domain";

/**
 * Dashboard — contract stats derive from list_contracts; person/car counts
 * and payment KPIs derive from list_people / list_cars / list_payments. All
 * aggregation is client-side over the full lists the backend returns.
 */
export function DashboardPage() {
  const navigate = useNavigate();
  const { data, isPending, error, refetch } = useContracts();
  const { data: people } = usePeople();
  const { data: cars } = useCars();
  const { data: profitSummary } = useDealershipProfitSummary();
  const { data: payments } = usePayments();

  const paymentStats = useMemo(() => {
    if (!payments) return null;
    // Collection state: checks follow their status; other methods count as
    // collected once a paid_at date is recorded (see utils/payment-state).
    const collected = sumAmounts(payments.filter((p) => paymentState(p) === "collected").map((p) => p.amount));
    const pendingPayments = payments.filter((p) => paymentState(p) === "pending");
    const pending = sumAmounts(pendingPayments.map((p) => p.amount));
    return {
      collected,
      pending,
      pendingCount: pendingPayments.length,
    };
  }, [payments]);

  const stats = useMemo(() => {
    if (!data) return null;
    const paid = data.filter((c) => c.status === "Paid");
    const unpaid = data.filter((c) => c.status === "Unpaid");
    return {
      total: data.length,
      paidCount: paid.length,
      unpaidCount: unpaid.length,
      totalValue: sumAmounts(data.map((c) => c.price)),
      paidValue: sumAmounts(paid.map((c) => c.price)),
      unpaidValue: sumAmounts(unpaid.map((c) => c.price)),
    };
  }, [data]);

  const monthly = useMemo(() => {
    if (!data || data.length === 0) return [];
    // Last 6 Jalali months (current first): count + value per month.
    const now = isoToJalali(todayISO());
    if (!now) return [];
    const buckets: Array<{ jy: number; jm: number; count: number; value: number }> = [];
    let { jy, jm } = now;
    for (let i = 0; i < 6; i++) {
      buckets.unshift({ jy, jm, count: 0, value: 0 });
      jm -= 1;
      if (jm < 1) {
        jm = 12;
        jy -= 1;
      }
    }
    for (const contract of data) {
      const j = isoToJalali(contract.date);
      if (!j) continue;
      const bucket = buckets.find((b) => b.jy === j.jy && b.jm === j.jm);
      if (bucket) {
        bucket.count += 1;
        bucket.value += contract.price;
      }
    }
    return buckets;
  }, [data]);

  const recent = useMemo(() => {
    if (!data) return [];
    return [...data].sort((a, b) => b.id - a.id).slice(0, 5);
  }, [data]);

  const maxCount = Math.max(1, ...monthly.map((m) => m.count));

  return (
    <>
      <PageHeader
        title="داشبورد"
        description="خلاصه وضعیت قراردادها و دسترسی سریع به ثبت‌ها."
        actions={
          <Button onClick={() => navigate("/contracts/new")}>
            <Plus size={16} />
            قرارداد جدید
          </Button>
        }
      />

      {/* Statistics are grouped by topic. Every card occupies exactly one
          grid track, so all cards in a row share the same width and the
          rows never mix half-width and double-width cards. */}
      <section className="mb-4">
        <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold text-ink-3">
          وضعیت قراردادها
          <span aria-hidden className="h-px flex-1 bg-line" />
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard icon={FileText} label="کل قراردادها" value={stats ? toPersianDigits(stats.total) : "—"} tone="brand" />
          <StatCard icon={Banknote} label="تسویه‌شده" value={stats ? toPersianDigits(stats.paidCount) : "—"} tone="success" />
          <StatCard icon={Wallet} label="در جریان" value={stats ? toPersianDigits(stats.unpaidCount) : "—"} tone="warning" />
        </div>
      </section>

      {/* Profit KPIs — computed by the backend (get_dealership_profit_summary);
          net profit is contract profit minus operating expenses. */}
      <section className="mb-4">
        <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold text-ink-3">
          آمار مالی و عملیاتی
          <span aria-hidden className="h-px flex-1 bg-line" />
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Users} label="اشخاص ثبت‌شده" value={people ? toPersianDigits(people.length) : "—"} tone="neutral" />
          <StatCard icon={CarFront} label="خودروهای ثبت‌شده" value={cars ? toPersianDigits(cars.length) : "—"} tone="neutral" />
          <StatCard icon={Banknote} label="مبلغ وصول‌شده" value={paymentStats ? formatRialSigned(paymentStats.collected) : "—"} tone="success" />
          <StatCard
            icon={Wallet}
            label="در انتظار وصول"
            value={paymentStats ? `${formatRialSigned(paymentStats.pending)} (${toPersianDigits(paymentStats.pendingCount)} مورد)` : "—"}
            tone="warning"
          />
          <StatCard
            icon={Receipt}
            label="جمع هزینه‌های جاری"
            value={profitSummary ? formatRialSigned(profitSummary.total_operating_expenses) : "—"}
            tone="warning"
          />
          <StatCard
            icon={Coins}
            label="جمع کمیسیون‌ها"
            value={profitSummary ? formatRialSigned(profitSummary.total_commission) : "—"}
            tone="brand"
          />
          <StatCard
            icon={TrendingUp}
            label="سود خالص نمایشگاه"
            value={profitSummary ? formatRialSigned(profitSummary.total_profit) : "—"}
            tone={profitSummary && profitSummary.total_profit < 0 ? "danger" : "success"}
          />
        </div>
      </section>

      <div className="mb-4 grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>قراردادهای ۶ ماه اخیر</CardTitle>
            <span className="text-xs text-ink-3">بر اساس تاریخ قرارداد</span>
          </CardHeader>
          <CardBody>
            {monthly.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-ink-3">برای نمایش نمودار، ابتدا قراردادی ثبت کنید.</p>
            ) : (
              <div className="flex h-[150px] items-end justify-between gap-2 px-1">
                {monthly.map((m) => (
                  <div key={`${m.jy}-${m.jm}`} className="flex flex-1 flex-col items-center gap-1.5" title={`${jalaliMonthName(m.jm)} ${toPersianDigits(m.jy)}: ${toPersianDigits(m.count)} قرارداد`}>
                    <span className="text-xs font-medium text-ink-2">{toPersianDigits(m.count)}</span>
                    <div
                      className="w-full max-w-[46px] rounded-t-md bg-brand transition-all"
                      style={{ height: `${Math.max(4, (m.count / maxCount) * 110)}px`, opacity: m.count === 0 ? 0.25 : 1 }}
                    />
                    <span className="text-[11px] text-ink-3">{jalaliMonthName(m.jm)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>ارزش قراردادها</CardTitle></CardHeader>
          <CardBody className="space-y-3 text-[13px]">
            <ValueRow label="تسویه‌شده" value={stats ? formatRialSigned(stats.paidValue) : "—"} className="text-success" />
            <ValueRow label="در جریان" value={stats ? formatRialSigned(stats.unpaidValue) : "—"} className="text-warning" />
            <ValueRow label="جمع کل" value={stats ? formatRialSigned(stats.totalValue) : "—"} className="text-ink font-semibold" />
          </CardBody>
        </Card>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <QuickAction icon={Users} label="افزودن شخص" onClick={() => navigate("/people")} />
        <QuickAction icon={CarFront} label="ثبت خودرو" onClick={() => navigate("/vehicles")} />
        <QuickAction icon={Wallet} label="ثبت پرداخت" onClick={() => navigate("/payments")} />
        <QuickAction icon={FileText} label="ثبت قرارداد" onClick={() => navigate("/contracts/new")} primary />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>آخرین قراردادها</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => navigate("/contracts")}>مشاهده همه</Button>
        </CardHeader>
        {isPending ? (
          <CardBody className="flex justify-center py-8"><span className="text-[13px] text-ink-3">در حال دریافت…</span></CardBody>
        ) : error ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : !data || data.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="هنوز قراردادی ثبت نشده است"
            description="با ثبت شخص، خودرو و اولین قرارداد، داشبورد شروع به تکمیل می‌شود."
            action={<Button onClick={() => navigate("/contracts/new")}><Plus size={16} />ثبت اولین قرارداد</Button>}
          />
        ) : (
          <TableWrap className="px-2 pb-2">
            <Table>
              <THead>
                <TR>
                  <TH>شناسه</TH>
                  <TH>فروشنده</TH>
                  <TH>خریدار</TH>
                  <TH>خودرو</TH>
                  <TH>مبلغ</TH>
                  <TH>وضعیت</TH>
                  <TH>تاریخ</TH>
                </TR>
              </THead>
              <TBody>
                {recent.map((contract: ContractSummary) => (
                  <TR key={contract.id} onClick={() => navigate(`/contracts/${contract.id}`)}>
                    <TD className="text-ink-3"><Identifier value={contract.id} /></TD>
                    <TD className="font-medium text-ink">{contract.seller_name ?? "—"}</TD>
                    <TD className="font-medium text-ink">{contract.buyer_name ?? "—"}</TD>
                    <TD>{contract.vehicle_type ?? "—"}</TD>
                    <TD><MoneyText amount={contract.price} /></TD>
                    <TD><ContractStatusBadge status={contract.status} /></TD>
                    <TD>{formatDateLong(contract.date)}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </TableWrap>
        )}
      </Card>
    </>
  );
}

const TONE_CLASSES = {
  brand: "bg-brand-soft text-brand-on-soft",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  neutral: "bg-surface-2 text-ink-2",
} as const;

function StatCard({
  icon: Icon,
  label,
  value,
  tone,
  className,
}: {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  label: string;
  value: string;
  tone: keyof typeof TONE_CLASSES;
  /** Extra grid placement classes (e.g. lg:col-span-2). */
  className?: string;
}) {
  return (
    <Card className={cn("flex items-center gap-3 px-4 py-3.5", className)}>
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${TONE_CLASSES[tone]}`}>
        <Icon size={17} strokeWidth={2} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-ink-3">{label}</p>
        <p className="mt-0.5 truncate text-sm font-bold text-ink">{value}</p>
      </div>
    </Card>
  );
}

function ValueRow({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className="flex items-center justify-between border-b border-line pb-2.5 last:border-b-0">
      <span className="text-ink-2">{label}</span>
      <span className={className}>{value}</span>
    </div>
  );
}

function QuickAction({
  icon: Icon,
  label,
  onClick,
  primary,
}: {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  label: string;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-[13px] font-medium transition-colors ${
        primary
          ? "border-brand bg-brand-soft text-brand-on-soft hover:bg-brand-soft/70"
          : "border-line bg-surface text-ink-2 hover:border-line-strong hover:text-ink"
      }`}
    >
      <Icon size={17} strokeWidth={2} />
      {label}
    </button>
  );
}
