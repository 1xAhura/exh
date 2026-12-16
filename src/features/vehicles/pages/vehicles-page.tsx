/**
 * Vehicles page: register a vehicle (`create_car`), inspect by id
 * (`get_car`), and review records known on this device (directory cache).
 */

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CarFront, Search } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { InfoAlert } from "@/components/common/info-alert";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { LoadingBlock } from "@/components/common/loading-block";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { CarFields } from "@/features/vehicles/components/car-form-fields";
import { CarCard } from "@/features/vehicles/components/car-card";
import {
  carFormSchema,
  EMPTY_CAR_FORM_DEFAULTS,
} from "@/features/vehicles/schemas/car.schema";
import { useCar, useCreateCar } from "@/features/vehicles/hooks/use-car";
import { useDirectoryStore } from "@/stores/directory.store";
import { normalizeDigits } from "@/lib/formatters/digits";
import { formatCount } from "@/lib/formatters/money";

/** Page-level schema: the flat car schema nested under a stable root key. */
const vehiclesPageSchema = z.object({ car: carFormSchema });
type VehiclesPageValues = z.infer<typeof vehiclesPageSchema>;

export function VehiclesPage() {
  const cars = useDirectoryStore((s) => s.cars);
  const known = React.useMemo(
    () => Object.values(cars).sort((a, b) => b.id - a.id),
    [cars],
  );

  const form = useForm<VehiclesPageValues>({
    resolver: zodResolver(vehiclesPageSchema),
    defaultValues: { car: { ...EMPTY_CAR_FORM_DEFAULTS } },
  });

  const createCar = useCreateCar({
    onSuccess: () => form.reset({ car: { ...EMPTY_CAR_FORM_DEFAULTS } }),
  });

  const submit = form.handleSubmit((values) => createCar.mutate(values.car));

  return (
    <div className="space-y-6">
      <PageHeader
        title="وسایل نقلیه"
        description="ثبت خودروهای مورد معامله و خودروهای معوض (تبدیلی)"
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>ثبت وسیله نقلیه</CardTitle>
            <CardDescription>
              مشخصات را مطابق سند خودرو وارد کنید؛ همهٔ فیلدها در بک‌اند
              اختیاری‌اند اما «نوع» را برای نمایش در فهرست قراردادها لازم است.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={submit} className="space-y-4">
                <CarFields control={form.control} baseName="car" />
                <div className="flex items-center gap-2">
                  <Button type="submit" disabled={createCar.isPending}>
                    <CarFront className="size-4" aria-hidden />
                    {createCar.isPending ? "در حال ثبت…" : "ثبت وسیله"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => form.reset({ car: { ...EMPTY_CAR_FORM_DEFAULTS } })}
                  >
                    پاک‌کردن فرم
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <LookupByIdCard />
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">وسایل ثبت‌شده از این دستگاه</h2>
          <span className="text-xs text-muted-foreground">
            {formatCount(known.length)} رکورد
          </span>
        </div>
        <InfoAlert>
          فهرست کامل وسایل در بک‌اند فعلی وجود ندارد؛ این بخش، کِش محلی
          رکوردهای این دستگاه است. رکورد سایر دستگاه‌ها را می‌توانید با شناسه
          در کادر «بررسی با شناسه» بخوانید.
        </InfoAlert>
        {known.length === 0 ? (
          <EmptyState
            icon={<CarFront />}
            title="فهرست محلی خالی است"
            description="با ثبت اولین وسیله، رکورد در فهرست بالا نمایش داده می‌شود."
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {known.map((car) => (
              <div key={car.id} className="rounded-lg border bg-card p-4 shadow-xs">
                <CarCard car={car} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function LookupByIdCard() {
  const [rawId, setRawId] = React.useState("");
  const [lookupId, setLookupId] = React.useState<number | null>(null);
  const { data, isPending, isError, error, refetch } = useCar(lookupId);

  const parsedId = (() => {
    const parsed = Number(normalizeDigits(rawId).replace(/[^0-9]/g, ""));
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  })();

  return (
    <Card>
      <CardHeader>
        <CardTitle>بررسی با شناسه</CardTitle>
        <CardDescription>
          خواندن مستقیم رکورد از بک‌اند با دستور get_car
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <form
          className="flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setLookupId(parsedId);
          }}
        >
          <Input
            dir="ltr"
            inputMode="numeric"
            className="tabular text-start"
            value={rawId}
            onChange={(event) => setRawId(event.target.value)}
            placeholder="123"
            aria-label="شناسه وسیله نقلیه"
          />
          <Button type="submit" variant="outline" disabled={parsedId == null}>
            <Search className="size-4" aria-hidden />
            بررسی
          </Button>
        </form>
        {lookupId != null && isPending ? <LoadingBlock rows={2} /> : null}
        {lookupId != null && isError ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : null}
        {lookupId != null && !isPending && !isError && data ? (
          <CarCard car={data} />
        ) : null}
      </CardContent>
    </Card>
  );
}
