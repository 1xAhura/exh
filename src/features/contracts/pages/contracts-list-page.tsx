/**
 * Contracts list page — client-side search/filter/sort over the real
 * `list_contracts` summaries (the backend exposes no query parameters).
 */

import * as React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { FileSignature, Plus, RotateCw, Search } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { LoadingTable } from "@/components/common/loading-block";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useContractsList } from "@/features/contracts/hooks/use-contracts";
import { ContractStatusBadge } from "@/features/contracts/components/contract-badges";
import { applyContractsFilters } from "@/features/contracts/types/contract.types";
import { formatRial, formatCount } from "@/lib/formatters/money";
import { formatJalaliDate } from "@/lib/formatters/jalali";
import { toPersianDigits } from "@/lib/formatters/digits";

export function ContractsListPage() {
  const navigate = useNavigate();
  const { data, isPending, isError, error, refetch, isFetching } = useContractsList();
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState<"all" | "Paid" | "Unpaid">("all");

  const filtered = React.useMemo(
    () => (data ? applyContractsFilters(data, { search, status }) : []),
    [data, search, status],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="قراردادها"
        description="فهرست همهٔ قراردادهای ثبت‌شده در بک‌اند"
        actions={
          <Button onClick={() => navigate("/contracts/new")}>
            <Plus className="size-4" aria-hidden />
            قرارداد جدید
          </Button>
        }
      />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1 md:max-w-72">
          <Search
            className="pointer-events-none absolute top-1/2 start-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="جست‌وجو در خریدار، فروشنده، وسیله یا شناسه…"
            className="ps-8"
            aria-label="جست‌وجوی قرارداد"
          />
        </div>
        <Select value={status} onValueChange={(value) => setStatus(value as typeof status)}>
          <SelectTrigger className="w-44" aria-label="فیلتر وضعیت">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همهٔ وضعیت‌ها</SelectItem>
            <SelectItem value="Unpaid">تسویه‌نشده</SelectItem>
            <SelectItem value="Paid">تسویه‌شده</SelectItem>
          </SelectContent>
        </Select>
        {isFetching && !isPending ? (
          <RotateCw className="size-4 animate-spin text-muted-foreground" aria-label="در حال به‌روزرسانی" />
        ) : null}
        {data ? (
          <span className="ms-auto text-xs text-muted-foreground">
            {formatCount(filtered.length)} نتیجه از {formatCount(data.length)} قرارداد
          </span>
        ) : null}
      </div>

      {/* States */}
      {isPending ? <LoadingTable rows={6} /> : null}
      {isError ? (
        <ErrorState
          error={error}
          onRetry={() => refetch()}
          hint="اگر قراردادی به شخص یا وسیله‌ای حذف‌شده ارجاع دهد، فهرست‌کردن با خطا مواجه می‌شود."
        />
      ) : null}
      {!isPending && !isError && data ? (
        filtered.length === 0 ? (
          data.length === 0 ? (
            <EmptyState
              icon={<FileSignature />}
              title="هنوز قراردادی ثبت نشده است"
              description="اولین قرارداد را از قرارداد کاغذی وارد کنید."
              action={
                <Button onClick={() => navigate("/contracts/new")}>
                  <Plus className="size-4" aria-hidden />
                  ثبت قرارداد
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={<Search />}
              title="نتیجه‌ای برای فیلترها پیدا نشد"
              description="عبارت جست‌وجو یا فیلتر وضعیت را تغییر دهید."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch("");
                    setStatus("all");
                  }}
                >
                  پاک‌کردن فیلترها
                </Button>
              }
            />
          )
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="overflow-hidden rounded-lg border bg-card shadow-xs"
          >
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-14">شناسه</TableHead>
                  <TableHead>تاریخ</TableHead>
                  <TableHead>خریدار</TableHead>
                  <TableHead>فروشنده</TableHead>
                  <TableHead>وسیله نقلیه</TableHead>
                  <TableHead className="text-end">مبلغ (ریال)</TableHead>
                  <TableHead>وضعیت</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((summary) => (
                  <TableRow
                    key={summary.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/contracts/${summary.id}`)}
                  >
                    <TableCell className="tabular font-semibold">
                      {toPersianDigits(summary.id)}
                    </TableCell>
                    <TableCell>{formatJalaliDate(summary.date)}</TableCell>
                    <TableCell className="max-w-40 truncate font-medium">
                      {summary.buyer_name ?? "—"}
                    </TableCell>
                    <TableCell className="max-w-40 truncate">
                      {summary.seller_name ?? "—"}
                    </TableCell>
                    <TableCell className="max-w-44 truncate">
                      {summary.vehicle_type ?? "—"}
                    </TableCell>
                    <TableCell className="tabular text-end font-medium">
                      {formatRial(summary.price, { withUnit: false })}
                    </TableCell>
                    <TableCell>
                      <ContractStatusBadge status={summary.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </motion.div>
        )
      ) : null}
    </div>
  );
}
