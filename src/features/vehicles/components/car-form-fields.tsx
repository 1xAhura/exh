/**
 * Reusable vehicle-information fields bound to any form that contains a
 * CarFormValues-shaped object under `baseName`.
 *
 * Typing contract: the caller guarantees that `${baseName}` addresses an
 * object matching CarFormValues inside the surrounding form tree, so the
 * internal path casts are safe.
 */

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { Control, FieldPath, FieldValues } from "react-hook-form";
import type { CarFormValues } from "../types/car.types";

interface CarFieldsProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  baseName: keyof TFieldValues & string;
}

export function CarFields<TFieldValues extends FieldValues>({
  control,
  baseName,
}: CarFieldsProps<TFieldValues>) {
  const path = (key: keyof CarFormValues): FieldPath<TFieldValues> =>
    `${baseName}.${key}` as FieldPath<TFieldValues>;

  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <FormField
        control={control}
        name={path("vehicle_type")}
        render={({ field }) => (
          <FormItem>
            <FormLabel>نوع وسیله نقلیه</FormLabel>
            <FormControl>
              <Input
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="مثال: پژو ۲۰۷ اتوماتیک"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={path("license_plate")}
        render={({ field }) => (
          <FormItem>
            <FormLabel>شماره پلاک</FormLabel>
            <FormControl>
              <Input
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="مثال: ۱۲ ب ۴۵۶ - ایران ۲۲"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={path("police_registration_number")}
        render={({ field }) => (
          <FormItem>
            <FormLabel>شماره ثبت پلیس</FormLabel>
            <FormControl>
              <Input
                dir="ltr"
                className="tabular text-start"
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="63-299"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={path("production_year")}
        render={({ field }) => (
          <FormItem>
            <FormLabel>سال مدل</FormLabel>
            <FormControl>
              <Input
                className="tabular"
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="۱۴۰۲"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={path("engine_number")}
        render={({ field }) => (
          <FormItem>
            <FormLabel>شماره موتور</FormLabel>
            <FormControl>
              <Input
                dir="ltr"
                className="tabular text-start"
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={path("chassis_number")}
        render={({ field }) => (
          <FormItem>
            <FormLabel>شماره شاسی</FormLabel>
            <FormControl>
              <Input
                dir="ltr"
                className="tabular text-start"
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={path("color")}
        render={({ field }) => (
          <FormItem className="md:col-span-2">
            <FormLabel>رنگ</FormLabel>
            <FormControl>
              <Input
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="مثال: سفید صدفی"
              />
            </FormControl>
            <FormDescription>
              رنگ را همان‌گونه که در سند ثبت شده وارد کنید.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
