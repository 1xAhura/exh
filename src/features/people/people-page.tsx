import { Info, Plus, Search, Users } from "lucide-react";
import { useState } from "react";
import { Identifier } from "@/components/common/value-text";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Table, TBody, TableWrap, TD, TH, THead, TR } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/states";
import { PersonDetailDialog } from "./person-detail-dialog";
import { PersonFormDrawer } from "./person-form-drawer";
import { useKnownPeople, usePersonLookup } from "@/hooks/use-people";
import { toPersianDigits } from "@/utils/format";
import { toastError, toastInfo, toastSuccess } from "@/stores/toast-store";

/**
 * People section.
 *
 * The backend has no "list all people" command (only get-by-id), so this
 * screen is scoped to the records registered or fetched during this session.
 * That scope is stated openly in the UI instead of pretending to be a full
 * directory.
 */
export function PeoplePage() {
  const people = useKnownPeople();
  const lookup = usePersonLookup();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [lookupValue, setLookupValue] = useState("");
  const [lookupBusy, setLookupBusy] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = people.filter((p) => {
    const q = search.trim();
    if (!q) return true;
    return [p.name, p.father_name, p.national_id, p.phone_number]
      .filter(Boolean)
      .some((v) => String(v).includes(q));
  });

  async function runLookup() {
    const id = Number(lookupValue.replace(/\D/g, ""));
    if (!id || lookupBusy) return;
    setLookupBusy(true);
    try {
      const person = await lookup(id);
      toastSuccess("شخص یافت شد", person.name ?? undefined);
      setLookupValue("");
    } catch (error) {
      toastError((error as Error).message);
    } finally {
      setLookupBusy(false);
    }
  }

  function notifyScope() {
    toastInfo(
      "فهرست کامل اشخاص در دسترس نیست",
      "نسخه فعلی هسته برنامه فهرست کامل اشخاص را ارائه نمی‌کند؛ اشخاصی که در این نشست ثبت یا فراخوانی شده‌اند نمایش داده می‌شوند.",
    );
  }

  return (
    <>
      <PageHeader
        title="اشخاص"
        description="ثبت خریداران و فروشندگان و مراجعه به مشخصات آن‌ها."
        actions={
          <Button onClick={() => setDrawerOpen(true)}>
            <Plus size={16} />
            افزودن شخص
          </Button>
        }
      />

      <Card className="mb-5">
        <CardBody className="flex flex-col gap-2.5 py-3.5 sm:flex-row sm:items-end">
          <div className="grid flex-1 gap-2 sm:grid-cols-[140px_1fr_auto] sm:items-center">
            <Field label="مراجعه با شناسه" htmlFor="lookup-id" className="sm:col-span-1">
              <Input
                id="lookup-id"
                dir="ltr"
                className="text-end"
                inputMode="numeric"
                placeholder="مثلاً ۳"
                value={lookupValue}
                onChange={(e) => setLookupValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") runLookup();
                }}
              />
            </Field>
            <p className="text-xs leading-5 text-ink-3 sm:pb-2.5 sm:pt-4">
              شناسه‌ای که هنگام ثبت شخص دریافت کرده‌اید را وارد کنید تا مشخصات از هسته برنامه بازخوانی شود.
            </p>
            <Button variant="secondary" onClick={runLookup} loading={lookupBusy} className="h-9 self-end">
              <Search size={15} />
              بازیابی
            </Button>
          </div>
        </CardBody>
      </Card>

      <Card>
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Users size={16} className="text-ink-3" />
            اشخاص این نشست
            <span className="text-xs font-normal text-ink-3">({toPersianDigits(filtered.length)} نفر)</span>
          </div>
          <button
            onClick={notifyScope}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink-2"
          >
            <Info size={13} />
            محدوده فهرست
          </button>
        </div>

        {people.length > 0 && (
          <div className="px-4 pt-3">
            <Input
              placeholder="جست‌وجو در نام، کد ملی یا تلفن…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-xs"
            />
          </div>
        )}

        {people.length === 0 ? (
          <EmptyState
            icon={Users}
            title="هنوز شخصی ثبت نشده است"
            description="برای شروع، مشخصات فروشنده یا خریدار را ثبت کنید. اشخاصی که در این نشست ثبت یا فراخوانی شوند همین‌جا فهرست می‌شوند."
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
                  <TH>نام پدر</TH>
                  <TH>کد ملی</TH>
                  <TH>تلفن</TH>
                  <TH align="end">عملیات</TH>
                </TR>
              </THead>
              <TBody>
                {filtered.map((person) => (
                  <TR key={person.id} onClick={() => setDetailId(person.id)}>
                    <TD className="text-ink-3">
                      <Identifier value={person.id} />
                    </TD>
                    <TD className="font-medium text-ink">{person.name ?? "بدون نام"}</TD>
                    <TD>{person.father_name ?? "—"}</TD>
                    <TD>
                      <Identifier value={person.national_id} />
                    </TD>
                    <TD>
                      <Identifier value={person.phone_number} />
                    </TD>
                    <TD align="end">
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
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </TableWrap>
        )}
      </Card>

      <PersonFormDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
      <PersonDetailDialog personId={detailId} onOpenChange={() => setDetailId(null)} />
    </>
  );
}
