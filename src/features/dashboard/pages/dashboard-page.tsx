/**
 * Dashboard — real aggregates derived from `list_contracts` only.
 * Payment totals are NOT derivable (the backend has no payment list command)
 * and the dashboard says so explicitly instead of showing invented numbers.
 */

import { useNavigate } from "react-router-dom";
import {
  BadgeCheck,
  CircleDollarSign,
  FileSignature,
  Hourglass,
  Plus,
  UserRound,
  CarFront,
} from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { InfoAlert } from "@/components/common/info-alert";
import { ErrorState } from "@/components/common/error-state";
import { EmptyState } from "@/components/common/empty-state";
import { LoadingTiles } from "@/components/common/loading-block";
import { StatTile } from "@/components/common/stat-tile";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useContractsList } from "@/features/contracts/hooks/use-contracts";
import { ContractStatusBadge } from "@/features/contracts/components/contract-badges";
import { sumInts } from "@/lib/formatters/number";
import { formatCount, formatRial } from "@/lib/formatters/money";
import { formatTodaySummary } from "@/lib/formatters/date";
import { formatJalaliDate } from "@/lib/formatters/jalali";
import { toPersianDigits } from "@/lib/formatters/digits";

export function DashboardPage() {
  const navigate = useNavigate();
  const { data, isPending, isError, error, refetch } = useContractsList();

  if (isPending) {
    return (
      <div className="space-y-6">
        <PageHeader title="داشبورد" description="نمای کلی معاملات بنگاه" />
        <LoadingTiles count={4} />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="داشبورد" description="نمای کلی معاملات بنگاه" />
        <ErrorState
          error={error}
          onRetry={() => refetch()}
          hint="اگر یکی از قراردادها به شخص یا وسیلهٔ ناموجود ارجاع داده باشد، فهرست‌کردن با خطا مواجه می‌شود."
        />
      </div>
    );
  }

  const contracts = data ?? [];
  const paidCount = contracts.filter((c) => c.status === "Paid").length;
  const unpaidCount = contracts.filter((c) => c.status === "Unpaid").length;
  const totalValue = sumInts(contracts.map((c) => c.price));
  const recent = [...contracts]
    .sort((a, b) => (a.date !== b.date ? (a.date < b.date ? 1 : -1) : b.id - a.id))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader title="داشبورد" description="نمای کلی معاملات بنگاه" />

      <p className="text-sm text-muted-foreground">{formatTodaySummary()}</p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="مجموع قراردادها"
          value={formatCount(contracts.length)}
          icon={<FileSignature />}
        />
        <StatTile
          label="تسویه‌شده"
          value={formatCount(paidCount)}
          tone="success"
          icon={<BadgeCheck />}
        />
        <StatTile
          label="در جریان (تسویه‌نشده)"
          value={formatCount(unpaidCount)}
          tone="warning"
          icon={<Hourglass />}
        />
        <StatTile
          label="ارزش کل معاملات"
          value={
            totalValue.overflow
              ? "بیش از حد نمایش"
              : formatRial(totalValue.total, { withUnit: false })
          }
          hint={totalValue.overflow ? "مجموع مبالغ از حد دقیق فراتر است" : "ریال"}
          icon={<CircleDollarSign />}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => navigate("/contracts/new")}>
          <Plus className="size-4" aria-hidden />
          قرارداد جدید
        </Button>
        <Button variant="outline" onClick={() => navigate("/people")}>
          <UserRound className="size-4" aria-hidden />
          ثبت شخص
        </Button>
        <Button variant="outline" onClick={() => navigate("/vehicles")}>
          <CarFront className="size-4" aria-hidden />
          ثبت وسیله نقلیه
        </Button>
      </div>

      <InfoAlert>
        این داشبورد فقط از داده‌های دستور list_contracts ساخته می‌شود؛ آمار
        پرداخت‌ها (مجموع وصولی، چک‌های در جریان و…) در نسخهٔ فعلی بک‌اند قابل
        استخراج نیست و عمداً نمایش داده نمی‌شود.
      </InfoAlert>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>آخرین قراردادها</CardTitle>
          <Button variant="link" size="sm" onClick={() => navigate("/contracts")}>
            مشاهدهٔ همه
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {recent.length === 0 ? (
            <EmptyState
              icon={<FileSignature />}
              title="هنوز قراردادی ثبت نشده است"
              description="با ثبت اولین قرارداد، خلاصهٔ آن اینجا نمایش داده می‌شود."
              className="py-8"
            />
          ) : (
            recent.map((summary) => (
              <button
                key={summary.id}
                type="button"
                onClick={() => navigate(`/contracts/${summary.id}`)}
                className="flex w-full flex-wrap items-center justify-between gap-2 rounded-md border bg-card/70 px-3 py-2.5 text-start transition-colors hover:bg-accent/60"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="tabular text-sm font-bold">
                    #{toPersianDigits(summary.id)}
                  </span>
                  <span className="text-sm">
                    {summary.buyer_name ?? "—"} ↔ {summary.seller_name ?? "—"}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {summary.vehicle_type ?? "—"}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="tabular text-sm">
                    {formatRial(summary.price, { withUnit: false })}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatJalaliDate(summary.date)}
                  </span>
                  <ContractStatusBadge status={summary.status} />
                </div>
              </button>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
