/**
 * Record pickers for the contract wizard.
 *
 * Backed by the backend list commands (list_people / list_cars): each picker
 * offers 1) choosing among all records registered in the core, 2) verifying
 * an id against the backend via get_person/get_car, and 3) creating a new
 * record through the standard drawer.
 */

import { Plus } from "lucide-react";
import { useState } from "react";
import { PlateText } from "@/components/common/license-plate";
import { Identifier } from "@/components/common/value-text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { PersonFormDrawer } from "@/features/people/person-form-drawer";
import { CarFormDrawer } from "@/features/vehicles/car-form-drawer";
import { useCarLookup, useCars } from "@/hooks/use-cars";
import { usePeople, usePersonLookup } from "@/hooks/use-people";
import { cn } from "@/utils/cn";
import { toLatinDigits, toPersianDigits } from "@/utils/format";

/** Shared shell for both pickers: selected banner + tabs. */
function PickerShell({
  selectedLabel,
  onClear,
  children,
}: {
  selectedLabel: React.ReactNode;
  onClear: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-xl border border-brand-soft-line bg-brand-soft px-3.5 py-2.5">
        <div className="min-w-0 text-[13px] font-medium text-brand-on-soft">{selectedLabel}</div>
        <button onClick={onClear} className="shrink-0 rounded-md px-2 py-1 text-xs text-brand-on-soft hover:bg-surface hover:text-ink">
          تغییر انتخاب
        </button>
      </div>
      {children}
    </div>
  );
}

function useIdLookup<T>(
  known: Array<{ id: number }>,
  lookup: (id: number) => Promise<T>,
) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function check(rawId: string): Promise<T | null> {
    const id = Number(rawId.replace(/\D/g, ""));
    setError(null);
    if (!id) {
      setError("شناسه را به‌صورت عدد وارد کنید");
      return null;
    }
    if (known.some((r) => r.id === id)) {
      setError(null);
      return null; // already listed; parent selects it directly
    }
    setBusy(true);
    try {
      return await lookup(id);
    } catch (e) {
      setError((e as Error).message);
      return null;
    } finally {
      setBusy(false);
    }
  }

  return { check, busy, error, setError };
}

function ListPlaceholder({ busy, emptyText }: { busy: boolean; emptyText: string }) {
  if (busy) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-lg bg-surface-2 px-3 py-3 text-xs text-ink-3">
        <Spinner size={14} />
        در حال دریافت فهرست از هسته برنامه…
      </div>
    );
  }
  return <p className="rounded-lg bg-surface-2 px-3 py-2 text-xs text-ink-3">{emptyText}</p>;
}

export function PersonPicker({
  label,
  selectedId,
  onSelect,
}: {
  label: string;
  selectedId: number | null;
  onSelect: (id: number) => void;
}) {
  const { data: people, isPending } = usePeople();
  const lookup = usePersonLookup();
  const [tab, setTab] = useState<"list" | "id">("list");
  const [search, setSearch] = useState("");
  const [rawId, setRawId] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { check, busy, error, setError } = useIdLookup(people ?? [], lookup);

  const list = people ?? [];
  const selected = selectedId !== null && selectedId > 0 ? list.find((p) => p.id === selectedId) : undefined;
  const filtered = list.filter((p) => {
    const q = search.trim();
    if (!q) return true;
    return [p.name, p.national_id, p.phone_number].filter(Boolean).some((v) => String(v).includes(q));
  });

  async function checkAndSelect() {
    if (selectedId !== null && selectedId > 0) return;
    // Ids already listed are selected without a backend round trip.
    const id = Number(rawId.replace(/\D/g, ""));
    if (id && list.some((p) => p.id === id)) {
      onSelect(id);
      setRawId("");
      return;
    }
    const person = await check(rawId);
    if (person) {
      onSelect(person.id);
      setRawId("");
    }
  }

  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <p className="mb-3 text-sm font-semibold text-ink">{label}</p>
      {selectedId !== null && selected ? (
        <PickerShell
          selectedLabel={
            <span>
              {selected.name ?? "بدون نام"} — کد ملی: {selected.national_id ? <Identifier value={selected.national_id} /> : "—"}
            </span>
          }
          onClear={() => onSelect(-1)}
        />
      ) : (
        <div className="space-y-3">
          <div className="flex gap-1 rounded-lg bg-surface-2 p-0.5">
            <button
              type="button"
              onClick={() => setTab("list")}
              disabled={isPending && list.length === 0}
              className={cn(
                "h-7 flex-1 rounded-md text-xs font-medium transition-colors disabled:opacity-40",
                tab === "list" ? "bg-surface text-ink shadow-card" : "text-ink-3 hover:text-ink-2",
              )}
            >
              اشخاص ثبت‌شده ({isPending ? "…" : toPersianDigits(list.length)})
            </button>
            <button
              type="button"
              onClick={() => setTab("id")}
              className={cn(
                "h-7 flex-1 rounded-md text-xs font-medium transition-colors",
                tab === "id" ? "bg-surface text-ink shadow-card" : "text-ink-3 hover:text-ink-2",
              )}
            >
              ورود شناسه
            </button>
          </div>

          {tab === "list" ? (
            <div className="space-y-2">
              <Input placeholder="جست‌وجو در نام، کد ملی یا تلفن…" value={search} onChange={(e) => setSearch(e.target.value)} className="h-8 text-[13px]" />
              <div className="max-h-44 space-y-1.5 overflow-y-auto">
                {list.length === 0 ? (
                  <ListPlaceholder busy={isPending} emptyText="هنوز شخصی ثبت نشده است؛ با «ورود شناسه» بازیابی کنید یا شخص جدید ثبت کنید." />
                ) : filtered.length === 0 ? (
                  <p className="rounded-lg bg-surface-2 px-3 py-2 text-xs text-ink-3">نتیجه‌ای یافت نشد.</p>
                ) : (
                  filtered.map((person) => (
                    <button
                      key={person.id}
                      type="button"
                      onClick={() => onSelect(person.id)}
                      className="flex w-full items-center justify-between rounded-lg border border-line px-3 py-2 text-[13px] text-ink-2 transition-colors hover:border-brand hover:bg-brand-soft hover:text-brand-on-soft"
                    >
                      <span className="font-medium text-ink">{person.name ?? "بدون نام"}</span>
                      <span className="text-xs text-ink-3">
                        شناسه: <Identifier value={person.id} />
                        {person.national_id && (
                          <>
                            {" — "}کد ملی: <Identifier value={person.national_id} />
                          </>
                        )}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Input
                  dir="ltr"
                  className="h-9 flex-1 text-end"
                  inputMode="numeric"
                  placeholder="شناسه شخص، مثلاً ۳"
                  value={rawId}
                  onChange={(e) => { setRawId(e.target.value); setError(null); }}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); checkAndSelect(); } }}
                />
                <Button variant="secondary" size="md" onClick={checkAndSelect} loading={busy}>
                  بررسی و انتخاب
                </Button>
              </div>
              {error && <p className="text-xs text-danger">{error}</p>}
              <p className="text-xs leading-5 text-ink-3">
                اگر شخص پیش‌تر در برنامه ثبت شده و شناسه آن را می‌دانید، شناسه را وارد کنید تا مشخصات از هسته برنامه بازخوانی شود.
              </p>
            </div>
          )}

          <Button variant="soft" size="sm" className="w-full" onClick={() => setDrawerOpen(true)}>
            <Plus size={14} />
            ثبت شخص جدید
          </Button>

          {busy && tab === "id" && <Spinner size={14} className="mx-auto" />}
        </div>
      )}

      <PersonFormDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onCreated={(id) => onSelect(id)}
      />
    </div>
  );
}

export function CarPicker({
  label,
  selectedId,
  onSelect,
}: {
  label: string;
  selectedId: number | null;
  onSelect: (id: number) => void;
}) {
  const { data: cars, isPending } = useCars();
  const lookup = useCarLookup();
  const [tab, setTab] = useState<"list" | "id">("list");
  const [search, setSearch] = useState("");
  const [rawId, setRawId] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { check, busy, error, setError } = useIdLookup(cars ?? [], lookup);

  const list = cars ?? [];
  const selected = selectedId !== null && selectedId > 0 ? list.find((c) => c.id === selectedId) : undefined;
  const filtered = list.filter((c) => {
    const q = search.trim();
    if (!q) return true;
    // Plate digits may be searched in Persian or Latin digits.
    return [c.vehicle_type, c.license_plate, c.production_year, c.color].filter(Boolean).some((v) => toLatinDigits(String(v)).includes(toLatinDigits(q)));
  });

  async function checkAndSelect() {
    if (selectedId !== null && selectedId > 0) return;
    const id = Number(rawId.replace(/\D/g, ""));
    if (id && list.some((c) => c.id === id)) {
      onSelect(id);
      setRawId("");
      return;
    }
    const car = await check(rawId);
    if (car) {
      onSelect(car.id);
      setRawId("");
    }
  }

  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <p className="mb-3 text-sm font-semibold text-ink">{label}</p>
      {selectedId !== null && selected ? (
        <PickerShell
          selectedLabel={
            <span>
              {selected.vehicle_type ?? "خودرو"}
              {selected.production_year ? ` (${selected.production_year})` : ""}
              {selected.license_plate ? <> — پلاک: <PlateText value={selected.license_plate} /></> : ""}
              {" "}
              <span className="text-xs font-normal">شناسه: <Identifier value={selected.id} /></span>
            </span>
          }
          onClear={() => onSelect(-1)}
        />
      ) : (
        <div className="space-y-3">
          <div className="flex gap-1 rounded-lg bg-surface-2 p-0.5">
            <button
              type="button"
              onClick={() => setTab("list")}
              disabled={isPending && list.length === 0}
              className={cn(
                "h-7 flex-1 rounded-md text-xs font-medium transition-colors disabled:opacity-40",
                tab === "list" ? "bg-surface text-ink shadow-card" : "text-ink-3 hover:text-ink-2",
              )}
            >
              خودروهای ثبت‌شده ({isPending ? "…" : toPersianDigits(list.length)})
            </button>
            <button
              type="button"
              onClick={() => setTab("id")}
              className={cn(
                "h-7 flex-1 rounded-md text-xs font-medium transition-colors",
                tab === "id" ? "bg-surface text-ink shadow-card" : "text-ink-3 hover:text-ink-2",
              )}
            >
              ورود شناسه
            </button>
          </div>

          {tab === "list" ? (
            <div className="space-y-2">
              <Input placeholder="جست‌وجو در نوع، پلاک یا سال…" value={search} onChange={(e) => setSearch(e.target.value)} className="h-8 text-[13px]" />
              <div className="max-h-44 space-y-1.5 overflow-y-auto">
                {list.length === 0 ? (
                  <ListPlaceholder busy={isPending} emptyText="هنوز خودرویی ثبت نشده است؛ با «ورود شناسه» بازیابی کنید یا خودرو جدید ثبت کنید." />
                ) : filtered.length === 0 ? (
                  <p className="rounded-lg bg-surface-2 px-3 py-2 text-xs text-ink-3">نتیجه‌ای یافت نشد.</p>
                ) : (
                  filtered.map((car) => (
                    <button
                      key={car.id}
                      type="button"
                      onClick={() => onSelect(car.id)}
                      className="flex w-full items-center justify-between rounded-lg border border-line px-3 py-2 text-[13px] text-ink-2 transition-colors hover:border-brand hover:bg-brand-soft hover:text-brand-on-soft"
                    >
                      <span className="font-medium text-ink">{car.vehicle_type ?? "خودرو"}</span>
                      <span className="text-xs text-ink-3">
                        شناسه: <Identifier value={car.id} />
                        {car.license_plate && <> — پلاک: <PlateText value={car.license_plate} /></>}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Input
                  dir="ltr"
                  className="h-9 flex-1 text-end"
                  inputMode="numeric"
                  placeholder="شناسه خودرو، مثلاً ۲"
                  value={rawId}
                  onChange={(e) => { setRawId(e.target.value); setError(null); }}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); checkAndSelect(); } }}
                />
                <Button variant="secondary" size="md" onClick={checkAndSelect} loading={busy}>
                  بررسی و انتخاب
                </Button>
              </div>
              {error && <p className="text-xs text-danger">{error}</p>}
              <p className="text-xs leading-5 text-ink-3">
                اگر خودرو پیش‌تر ثبت شده و شناسه آن را می‌دانید، شناسه را وارد کنید تا مشخصات بازخوانی شود.
              </p>
            </div>
          )}

          <Button variant="soft" size="sm" className="w-full" onClick={() => setDrawerOpen(true)}>
            <Plus size={14} />
            ثبت خودرو جدید
          </Button>

          {busy && tab === "id" && <Spinner size={14} className="mx-auto" />}
        </div>
      )}

      <CarFormDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onCreated={(id) => onSelect(id)}
      />
    </div>
  );
}
