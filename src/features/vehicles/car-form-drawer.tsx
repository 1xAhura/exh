import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { LicensePlateInput, isCompletePlate } from "@/components/common/license-plate";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RialInput } from "@/components/ui/rial-input";
import { useCreateCar, useUpdateCar } from "@/hooks/use-cars";
import { optionalText, requiredText } from "@/utils/schemas";
import { formatRial } from "@/utils/format";
import { cn } from "@/utils/cn";
import type { Car, CarOwnership } from "@/types/domain";

const carSchema = z.object({
  vehicle_type: requiredText(120, "نوع خودرو"),
  police_registration_number: optionalText(60),
  engine_number: optionalText(60),
  chassis_number: optionalText(60),
  production_year: optionalText(20),
  color: optionalText(40),
});

export type CarFormValues = z.input<typeof carSchema>;

/**
 * Side drawer form for a vehicle. Without `car` it registers a new one
 * (create_car); with `car` it edits the full record (update_car — the
 * backend replaces the whole record, so every field is sent).
 */
export function CarFormDrawer({
  open,
  onOpenChange,
  onCreated,
  car,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (carId: number) => void;
  /** When set, the drawer edits this existing car instead of creating. */
  car?: Car | null;
}) {
  const createCar = useCreateCar(onCreated);
  const updateCar = useUpdateCar(() => onOpenChange(false));
  /** Initial purchase price in IRR (digits string; empty = unset). */
  const [purchasePrice, setPurchasePrice] = useState("");
  /** Ownership classification — dealership asset vs consignment vehicle. */
  const [ownership, setOwnership] = useState<CarOwnership>("Owned");
  /**
   * License plate — canonical structured string («13ب111 10») or "".
   * Validated outside the zod schema because it is produced by the
   * structured LicensePlateInput, not a plain text field.
   */
  const [licensePlate, setLicensePlate] = useState("");
  const [plateError, setPlateError] = useState<string | null>(null);
  const form = useForm<CarFormValues>({
    resolver: zodResolver(carSchema),
    defaultValues: {
      vehicle_type: "",
      police_registration_number: "",
      engine_number: "",
      chassis_number: "",
      production_year: "",
      color: "",
    },
  });

  // Sync form values whenever the drawer opens (create: blank, edit: record).
  useEffect(() => {
    if (!open) return;
    setPurchasePrice(car?.purchase_price != null ? String(car.purchase_price) : "");
    setLicensePlate(car?.license_plate ?? "");
    setPlateError(null);
    setOwnership(car?.ownership ?? "Owned");
    if (car) {
      form.reset({
        vehicle_type: car.vehicle_type ?? "",
        police_registration_number: car.police_registration_number ?? "",
        engine_number: car.engine_number ?? "",
        chassis_number: car.chassis_number ?? "",
        production_year: car.production_year ?? "",
        color: car.color ?? "",
      });
    } else {
      form.reset();
    }
    // Re-run when the edited car changes or the drawer reopens.
  }, [open, car?.id]);

  const submit = form.handleSubmit((values) => {
    const plate = licensePlate.trim();
    if (plate !== "" && !isCompletePlate(plate)) {
      setPlateError("پلاک کامل نیست؛ همه بخش‌ها (۲ رقم + حرف + ۳ رقم + کد شهر) را پر کنید یا پلاک را پاک کنید.");
      return;
    }
    setPlateError(null);
    const payload = {
      vehicle_type: values.vehicle_type || null,
      police_registration_number: values.police_registration_number ?? null,
      engine_number: values.engine_number ?? null,
      chassis_number: values.chassis_number ?? null,
      production_year: values.production_year ?? null,
      color: values.color ?? null,
      license_plate: plate === "" ? null : plate,
      purchase_price: purchasePrice === "" ? null : Number(purchasePrice),
      // New cars start InStock; editing keeps the stored status — status
      // changes go through update_car_inventory_status / the sale flow.
      ownership,
      inventory_status: car ? car.inventory_status : "InStock",
    };
    if (car) {
      updateCar.mutate({ id: car.id, ...payload });
    } else {
      createCar.mutate(payload, {
        onSuccess: () => {
          form.reset();
          onOpenChange(false);
        },
      });
    }
  });

  const error = (name: keyof CarFormValues) => form.formState.errors[name]?.message as string | undefined;
  const busy = createCar.isPending || updateCar.isPending;

  return (
    <Drawer open={open} onOpenChange={(o) => { if (!busy) onOpenChange(o); }}>
      <DrawerContent
        title={car ? "ویرایش خودرو" : "ثبت خودرو"}
        description={
          car
            ? "مشخصات خودرو را ویرایش کنید. تمام فیلدها در هسته برنامه جایگزین می‌شوند."
            : "مشخصات خودروی مورد معامله را ثبت کنید. تنها نوع خودرو الزامی است."
        }
      >
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="نوع خودرو" required htmlFor="car-type" error={error("vehicle_type")}>
              <Input id="car-type" placeholder="مثلاً پژو ۲۰۶ تیپ ۵" {...form.register("vehicle_type")} invalid={!!error("vehicle_type")} />
            </Field>
            <Field label="سال تولید" htmlFor="car-year" error={error("production_year")}>
              <Input id="car-year" placeholder="مثلاً ۱۴۰۴" {...form.register("production_year")} invalid={!!error("production_year")} />
            </Field>
          </div>

          <Field label="رنگ" htmlFor="car-color" error={error("color")}>
            <Input id="car-color" {...form.register("color")} invalid={!!error("color")} />
          </Field>

          <Field
            label="پلاک خودرو"
            error={plateError ?? undefined}
            hint="قالب پلاک ملی: ۲ رقم، حرف، ۳ رقم و کد شهر — از چپ به راست"
          >
            <LicensePlateInput
              value={licensePlate}
              onChange={(next) => {
                setLicensePlate(next);
                setPlateError(null);
              }}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="شماره موتور" htmlFor="car-engine" error={error("engine_number")}>
              <Input id="car-engine" dir="ltr" className="text-end" {...form.register("engine_number")} invalid={!!error("engine_number")} />
            </Field>
            <Field label="شماره شاسی" htmlFor="car-chassis" error={error("chassis_number")}>
              <Input id="car-chassis" dir="ltr" className="text-end" {...form.register("chassis_number")} invalid={!!error("chassis_number")} />
            </Field>
          </div>

          <Field label="شماره ثبت پلیس" htmlFor="car-police" error={error("police_registration_number")}>
            <Input id="car-police" dir="ltr" className="text-end" {...form.register("police_registration_number")} invalid={!!error("police_registration_number")} />
          </Field>

          <Field
            label="مالکیت خودرو"
            hint="متعلق به نمایشگاه: دارایی نمایشگاه است. امانی: برای فروش به نمایشگاه سپرده شده اما دارایی نمایشگاه نیست."
          >
            <div className="grid grid-cols-2 gap-2">
              <label
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-[13px] font-medium transition-colors",
                  ownership === "Owned"
                    ? "border-brand bg-brand-soft text-brand-on-soft"
                    : "border-line text-ink-2 hover:border-ink-3/50",
                )}
              >
                <input
                  type="radio"
                  name="car-ownership"
                  className="accent-brand"
                  checked={ownership === "Owned"}
                  onChange={() => setOwnership("Owned")}
                />
                متعلق به نمایشگاه
              </label>
              <label
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-[13px] font-medium transition-colors",
                  ownership === "Consigned"
                    ? "border-brand bg-brand-soft text-brand-on-soft"
                    : "border-line text-ink-2 hover:border-ink-3/50",
                )}
              >
                <input
                  type="radio"
                  name="car-ownership"
                  className="accent-brand"
                  checked={ownership === "Consigned"}
                  onChange={() => setOwnership("Consigned")}
                />
                امانی
              </label>
            </div>
          </Field>

          <Field
            label="قیمت خرید اولیه (اختیاری)"
            hint={purchasePrice ? formatRial(Number(purchasePrice)) : "مبنای محاسبه سود نمایشگاه هنگام فروش"}
          >
            <RialInput value={purchasePrice} onChange={setPurchasePrice} placeholder="مثلاً ۱۰٬۰۰۰٬۰۰۰٬۰۰۰" />
          </Field>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={busy}>
              انصراف
            </Button>
            <Button type="submit" loading={busy}>
              {car ? "ذخیره تغییرات" : "ثبت خودرو"}
            </Button>
          </div>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
