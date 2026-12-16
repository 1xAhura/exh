/**
 * Vehicle reference block: register a new car or use an existing id (verified
 * through the real get_car command).
 */

import * as React from "react";
import { useWatch, useFormContext } from "react-hook-form";
import type { Control, FieldPath, FieldValues, PathValue } from "react-hook-form";
import { CarFront, Search, UserPlus } from "lucide-react";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CarFields } from "@/features/vehicles/components/car-form-fields";
import { CarCard } from "@/features/vehicles/components/car-card";
import { useCar } from "@/features/vehicles/hooks/use-car";
import { useDirectoryStore } from "@/stores/directory.store";
import { LoadingBlock } from "@/components/common/loading-block";
import { carDisplayField } from "@/features/vehicles/types/car.types";
import { cn } from "@/lib/utils";

interface CarRefBlockProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  sourceName: string;
  idName: string;
  newBaseName: string;
}

export function CarRefBlock<TFieldValues extends FieldValues>({
  control,
  sourceName,
  idName,
  newBaseName,
}: CarRefBlockProps<TFieldValues>) {
  const path = (name: string) => name as FieldPath<TFieldValues>;
  const source = useWatch({ control, name: path(sourceName) }) as "new" | "existing";
  const existingId = useWatch({ control, name: path(idName) }) as number | null;
  const { setValue } = useFormContext<TFieldValues>();
  const cars = useDirectoryStore((s) => s.cars);

  const [inspectedId, setInspectedId] = React.useState<number | null>(null);
  const lookupId =
    source === "existing" && inspectedId != null && inspectedId > 0
      ? inspectedId
      : null;
  const carQuery = useCar(lookupId);

  const knownCars = React.useMemo(
    () =>
      Object.values(cars)
        .sort((a, b) => b.id - a.id)
        .slice(0, 50),
    [cars],
  );

  return (
    <div className="space-y-3">
      <FormField
        control={control}
        name={path(sourceName)}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="sr-only">نحوه ثبت وسیله نقلیه</FormLabel>
            <RadioGroup
              value={field.value}
              onValueChange={field.onChange}
              className="flex flex-wrap gap-2"
            >
              {(
                [
                  { value: "new", label: "ثبت وسیله جدید", icon: UserPlus },
                  { value: "existing", label: "انتخاب وسیله موجود", icon: CarFront },
                ] as const
              ).map((option) => {
                const Icon = option.icon;
                return (
                  <label
                    key={option.value}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors",
                      field.value === option.value
                        ? "border-primary bg-accent/60 font-medium"
                        : "hover:bg-muted/60",
                    )}
                  >
                    <RadioGroupItem value={option.value} className="sr-only" />
                    <Icon className="size-4 text-primary" aria-hidden />
                    {option.label}
                  </label>
                );
              })}
            </RadioGroup>
            <FormMessage />
          </FormItem>
        )}
      />

      {source === "new" ? (
        <CarFields control={control} baseName={newBaseName} />
      ) : (
        <div className="space-y-3 rounded-md border border-dashed p-3">
          <div className="flex flex-wrap items-end gap-2">
            <FormField
              control={control}
              name={path(idName)}
              render={({ field }) => (
                <FormItem className="w-36">
                  <FormLabel>شناسه وسیله</FormLabel>
                  <FormControl>
                    <Input
                      dir="ltr"
                      inputMode="numeric"
                      className="tabular text-start"
                      value={field.value ?? ""}
                      onChange={(event) => {
                        const digits = event.target.value.replace(/[^0-9]/g, "");
                        field.onChange(digits === "" ? null : Number(digits));
                      }}
                      placeholder="مثلاً ۴"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="button"
              variant="outline"
              disabled={existingId == null || existingId < 1}
              onClick={() => setInspectedId(existingId)}
            >
              <Search className="size-4" aria-hidden />
              بررسی رکورد
            </Button>
            {knownCars.length > 0 ? (
              <Select
                value={existingId != null ? String(existingId) : undefined}
                onValueChange={(value) => {
                  const id = Number(value);
                  setValue(path(idName), id as PathValue<TFieldValues, FieldPath<TFieldValues>>, { shouldValidate: true });
                  setInspectedId(id);
                }}
              >
                <SelectTrigger className="w-56">
                  <SelectValue placeholder="از فهرست محلی…" />
                </SelectTrigger>
                <SelectContent>
                  {knownCars.map((car) => (
                    <SelectItem key={car.id} value={String(car.id)}>
                      {carDisplayField(car.vehicle_type)} (#{car.id})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : null}
          </div>
          {lookupId != null && carQuery.isPending ? <LoadingBlock rows={2} /> : null}
          {lookupId != null && carQuery.isError ? (
            <p className="text-xs text-destructive">
              خواندن رکورد با شناسه {lookupId} ناموفق بود؛ شناسه را بررسی کنید.
            </p>
          ) : null}
          {lookupId != null && carQuery.data ? (
            <div className="rounded-md border bg-muted/30 p-3">
              <CarCard car={carQuery.data} />
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
