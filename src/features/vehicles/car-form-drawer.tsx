import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useCreateCar, useUpdateCar } from "@/hooks/use-cars";
import { optionalText, requiredText } from "@/utils/schemas";
import type { Car } from "@/types/domain";

const carSchema = z.object({
  vehicle_type: requiredText(120, "نوع خودرو"),
  police_registration_number: optionalText(60),
  engine_number: optionalText(60),
  chassis_number: optionalText(60),
  production_year: optionalText(20),
  color: optionalText(40),
  license_plate: optionalText(40),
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
  const form = useForm<CarFormValues>({
    resolver: zodResolver(carSchema),
    defaultValues: {
      vehicle_type: "",
      police_registration_number: "",
      engine_number: "",
      chassis_number: "",
      production_year: "",
      color: "",
      license_plate: "",
    },
  });

  // Sync form values whenever the drawer opens (create: blank, edit: record).
  useEffect(() => {
    if (!open) return;
    if (car) {
      form.reset({
        vehicle_type: car.vehicle_type ?? "",
        police_registration_number: car.police_registration_number ?? "",
        engine_number: car.engine_number ?? "",
        chassis_number: car.chassis_number ?? "",
        production_year: car.production_year ?? "",
        color: car.color ?? "",
        license_plate: car.license_plate ?? "",
      });
    } else {
      form.reset();
    }
    // Re-run when the edited car changes or the drawer reopens.
  }, [open, car?.id]);

  const submit = form.handleSubmit((values) => {
    const payload = {
      vehicle_type: values.vehicle_type || null,
      police_registration_number: values.police_registration_number ?? null,
      engine_number: values.engine_number ?? null,
      chassis_number: values.chassis_number ?? null,
      production_year: values.production_year ?? null,
      color: values.color ?? null,
      license_plate: values.license_plate ?? null,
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

          <div className="grid grid-cols-2 gap-3">
            <Field label="رنگ" htmlFor="car-color" error={error("color")}>
              <Input id="car-color" {...form.register("color")} invalid={!!error("color")} />
            </Field>
            <Field label="پلاک خودرو" htmlFor="car-plate" error={error("license_plate")} hint="مطابق پلاک، مثلاً: ۱۲ ب ۳۴۵ ایران ۲۲">
              <Input id="car-plate" {...form.register("license_plate")} invalid={!!error("license_plate")} />
            </Field>
          </div>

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
