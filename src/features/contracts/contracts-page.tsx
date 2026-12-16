import { FileText, Plus, RefreshCw, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ContractStatusBadge } from "@/components/common/domain-badges";
import { MoneyText } from "@/components/common/value-text";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Segmented } from "@/components/ui/segmented";
import { Table, TBody, TableWrap, TD, TH, THead, TR, TableSkeleton } from "@/components/ui/table";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useContracts } from "@/hooks/use-contracts";
import { formatDate, formatRial, toPersianDigits } from "@/utils/format";
import { sumAmounts } from "@/utils/integer";
import { Identifier } from "@/components/common/value-text";
import type { ContractStatus, ContractSummary } from "@/types/domain";

type StatusFilter = "all" | ContractStatus;

/**
 * Contracts list — backed by list_contracts (the only list command the
 * backend exposes). Search and status filtering run client-side over the
 * loaded summaries.
 */
export function ContractsPage() {
  const navigate = useNavigate();
  const { data, isPending, error, refetch, isFetching } = useContracts();
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.trim();
    return data
      .filter((c) => (filter === "all" ? true : c.status === filter))
      .filter((c) => {
        if (!q) return true;
        return [c.seller_name, c.buyer_name, c.vehicle_type]
          .filter(Boolean)
          .some((v) => String(v).includes(q));
      })
      .sort((a, b) => b.id - a.id);
  }, [data, filter, search]);

  const totalValue = useMemo(() => (data ? sumAmounts(data.map((c) => c.price)) : 0), [data]);

  function openDetail(contract: ContractSummary) {
    navigate(`/contracts/${contract.id}`);
  }

  return (
    <>
      <PageHeader
        title="قراردادها"
        description="فهرست قراردادهای ثبت‌شده در هسته برنامه."
        actions={
          <Button onClick={() => navigate("/contracts/new")}>
            <Plus size={16} />
            قرارداد جدید
          </Button>
        }
      />

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="flex flex-1 items-center gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <FileText size={16} className="text-ink-3" />
              <span className="hidden md:inline">قراردادها</span>
              {data && <span className="text-xs font-normal text-ink-3">({toPersianDigits(data.length)} مورد)</span>}
            </div>
            <Input
              placeholder="جست‌وجو در نام طرفین یا نوع خودرو…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-[260px]"
            />
          </div>
          <div className="flex items-center gap-2">
            <Segmented<StatusFilter>
              size="sm"
              ariaLabel="فیلتر وضعیت قرارداد"
              items={[
                { value: "all", label: "همه" },
                { value: "Unpaid", label: "تسویه‌نشده" },
                { value: "Paid", label: "تسویه‌شده" },
              ]}
              value={filter}
              onChange={setFilter}
            />
            <Button variant="ghost" size="icon" onClick={() => refetch()} aria-label="بازخوانی" title="بازخوانی">
              <RefreshCw size={15} className={isFetching ? "animate-spin" : undefined} />
            </Button>
          </div>
        </div>

        {isPending ? (
          <TableWrap className="px-2 pb-2">
            <Table>
              <THead>
                <TR>
                  <TH>شناسه</TH>
                  <TH>فروشنده</TH>
                  <TH>خریدار</TH>
                  <TH>خودرو</TH>
                  <TH>مبلغ کل</TH>
                  <TH>وضعیت</TH>
                  <TH>تاریخ</TH>
                </TR>
              </THead>
              <TableSkeleton rows={4} cols={7} />
            </Table>
          </TableWrap>
        ) : error ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : !data || data.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="هنوز قراردادی ثبت نشده است"
            description="اولین قرارداد را با ثبت مشخصات طرفین، خودرو و پرداخت‌ها ایجاد کنید."
            action={<Button onClick={() => navigate("/contracts/new")}><Plus size={16} />قرارداد جدید</Button>}
          />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Search} title="نتیجه‌ای یافت نشد" description="عبارت جست‌وجو یا فیلتر وضعیت را تغییر دهید." />
        ) : (
          <>
            <TableWrap className="px-2 pb-2">
              <Table>
                <THead>
                  <TR>
                    <TH>شناسه</TH>
                    <TH>فروشنده</TH>
                    <TH>خریدار</TH>
                    <TH>خودرو</TH>
                    <TH>مبلغ کل</TH>
                    <TH>وضعیت</TH>
                    <TH>تاریخ</TH>
                  </TR>
                </THead>
                <TBody>
                  {filtered.map((contract) => (
                    <TR key={contract.id} onClick={() => openDetail(contract)} title="مشاهده جزئیات قرارداد">
                      <TD className="text-ink-3"><Identifier value={contract.id} /></TD>
                      <TD className="font-medium text-ink">{contract.seller_name ?? "—"}</TD>
                      <TD className="font-medium text-ink">{contract.buyer_name ?? "—"}</TD>
                      <TD>{contract.vehicle_type ?? "—"}</TD>
                      <TD><MoneyText amount={contract.price} /></TD>
                      <TD><ContractStatusBadge status={contract.status} /></TD>
                      <TD>{formatDate(contract.date)}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </TableWrap>
            <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-xs text-ink-3">
              <span>ارزش کل قراردادهای فهرست‌شده: <span className="font-medium text-ink-2">{formatRial(totalValue)}</span></span>
              <span>برای مشاهده جزئیات، روی ردیف کلیک کنید</span>
            </div>
          </>
        )}
      </Card>
    </>
  );
}
