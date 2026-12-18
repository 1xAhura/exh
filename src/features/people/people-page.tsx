import { Plus, Search, Trash2, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { Identifier } from "@/components/common/value-text";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Table, TableSkeleton, TBody, TableWrap, TD, TH, THead, TR } from "@/components/ui/table";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { PersonDetailDialog } from "./person-detail-dialog";
import { PersonFormDrawer } from "./person-form-drawer";
import { useDeletePerson, usePeople } from "@/hooks/use-people";
import { toPersianDigits } from "@/utils/format";
import type { Person, PersonSummary } from "@/types/domain";

/**
 * People directory — backed by list_people. Search runs client-side over
 * the loaded summaries; details, editing and deletion go through
 * get_person / update_person / delete_person.
 */
export function PeoplePage() {
  const { data, isPending, error, refetch } = usePeople();
  const deletePerson = useDeletePerson();
  const [drawerOpen, setDrawerOpen] = useState(false);
  /** Full record handed over from the detail dialog for editing. */
  const [editPerson, setEditPerson] = useState<Person | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PersonSummary | null>(null);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.trim();
    return [...data]
      .sort((a, b) => b.id - a.id)
      .filter((p) => {
        if (!q) return true;
        return [p.name, p.national_id, p.phone_number].filter(Boolean).some((v) => String(v).includes(q));
      });
  }, [data, search]);

  return (
    <>
      <PageHeader
        title="اشخاص"
        description="فهرست کامل اشخاص ثبت‌شده در هسته برنامه؛ خریداران و فروشندگان قراردادها."
        actions={
          <Button onClick={() => setDrawerOpen(true)}>
            <Plus size={16} />
            افزودن شخص
          </Button>
        }
      />

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="flex flex-1 items-center gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Users size={16} className="text-ink-3" />
              <span className="hidden md:inline">اشخاص</span>
              {data && <span className="text-xs font-normal text-ink-3">({toPersianDigits(data.length)} نفر)</span>}
            </div>
            <Input
              placeholder="جست‌وجو در نام، کد ملی یا تلفن…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-[260px]"
            />
          </div>
        </div>

        {isPending ? (
          <TableWrap className="px-2 pb-2">
            <Table>
              <THead>
                <TR>
                  <TH>شناسه</TH>
                  <TH>نام</TH>
                  <TH>کد ملی</TH>
                  <TH>تلفن</TH>
                  <TH align="end">عملیات</TH>
                </TR>
              </THead>
              <TableSkeleton rows={4} cols={5} />
            </Table>
          </TableWrap>
        ) : error ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : !data || data.length === 0 ? (
          <EmptyState
            icon={Users}
            title="هنوز شخصی ثبت نشده است"
            description="مشخصات فروشنده یا خریدار را ثبت کنید تا در قراردادها قابل انتخاب باشد."
            action={<Button onClick={() => setDrawerOpen(true)}><Plus size={16} />افزودن شخص</Button>}
          />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Search} title="نتیجه‌ای یافت نشد" description="عبارت جست‌وجو را تغییر دهید." />
        ) : (
          <TableWrap className="px-2 pb-2">
            <Table>
              <THead>
                <TR>
                  <TH>شناسه</TH>
                  <TH>نام</TH>
                  <TH>کد ملی</TH>
                  <TH>تلفن</TH>
                  <TH align="end">عملیات</TH>
                </TR>
              </THead>
              <TBody>
                {filtered.map((person) => (
                  <TR key={person.id} onClick={() => setDetailId(person.id)} title="مشاهده جزئیات شخص">
                    <TD className="text-ink-3">
                      <Identifier value={person.id} />
                    </TD>
                    <TD className="font-medium text-ink">{person.name ?? "بدون نام"}</TD>
                    <TD>
                      <Identifier value={person.national_id} />
                    </TD>
                    <TD>
                      <Identifier value={person.phone_number} />
                    </TD>
                    <TD align="end">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailId(person.id);
                          }}
                        >
                          مشاهده
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="حذف شخص"
                          title="حذف شخص"
                          className="text-ink-3 hover:bg-danger-soft hover:text-danger"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(person);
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
      <PersonFormDrawer
        key={editPerson ? `edit-${editPerson.id}` : "create"}
        open={drawerOpen || editPerson !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDrawerOpen(false);
            setEditPerson(null);
          }
        }}
        person={editPerson}
        onCreated={() => setDrawerOpen(false)}
      />

      <PersonDetailDialog
        personId={detailId}
        onOpenChange={(open) => {
          if (!open) setDetailId(null);
        }}
        onEdit={(person) => {
          setDetailId(null);
          setEditPerson(person);
        }}
        onDelete={(person) => {
          setDetailId(null);
          setDeleteTarget(person);
        }}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="حذف شخص"
        message={
          deleteTarget && (
            <>
              شخص «{deleteTarget.name ?? "بدون نام"}» با شناسه <Identifier value={deleteTarget.id} /> از هسته برنامه حذف
              شود؟ این عملیات بازگشت‌پذیر نیست. اگر این شخص در قراردادی خریدار یا فروشنده باشد، آن قرارداد دیگر قابل
              نمایش نخواهد بود.
            </>
          )
        }
        confirmLabel="حذف شخص"
        loading={deletePerson.isPending}
        onConfirm={() => {
          if (deleteTarget) {
            deletePerson.mutate(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </>
  );
}
