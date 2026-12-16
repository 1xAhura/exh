/**
 * Reusable person-information fields (seller/buyer share identical shapes).
 * Bound to any form containing a PersonFormValues-shaped object under
 * `baseName` — the caller guarantees the path typing (see path cast below).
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
import { Textarea } from "@/components/ui/textarea";
import { NationalIdInput } from "@/components/forms/national-id-input";
import { PhoneInput } from "@/components/forms/phone-input";
import type { Control, FieldPath, FieldValues } from "react-hook-form";
import type { PersonFormValues } from "../types/person.types";

interface PersonFieldsProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  baseName: keyof TFieldValues & string;
  /** Show the national-id / phone soft hints (default true). */
  showHints?: boolean;
}

export function PersonFields<TFieldValues extends FieldValues>({
  control,
  baseName,
  showHints = true,
}: PersonFieldsProps<TFieldValues>) {
  const path = (key: keyof PersonFormValues): FieldPath<TFieldValues> =>
    `${baseName}.${key}` as FieldPath<TFieldValues>;

  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <FormField
        control={control}
        name={path("name")}
        render={({ field }) => (
          <FormItem>
            <FormLabel>نام و نام خانوادگی</FormLabel>
            <FormControl>
              <Input
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="مثال: علی رضایی"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={path("father_name")}
        render={({ field }) => (
          <FormItem>
            <FormLabel>نام پدر</FormLabel>
            <FormControl>
              <Input
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="مثال: محمد"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={path("national_id")}
        render={({ field }) => (
          <FormItem>
            <FormLabel>کد ملی</FormLabel>
            <FormControl>
              <NationalIdInput
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            </FormControl>
            {showHints ? (
              <FormDescription>
                مطابق شناسنامه؛ بررسی تطابق ارقام به‌صورت هشدار انجام می‌شود.
              </FormDescription>
            ) : null}
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={path("place_of_issue")}
        render={({ field }) => (
          <FormItem>
            <FormLabel>محل صدور</FormLabel>
            <FormControl>
              <Input
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="مثال: تهران"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={path("phone_number")}
        render={({ field }) => (
          <FormItem>
            <FormLabel>شماره تماس</FormLabel>
            <FormControl>
              <PhoneInput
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
        name={path("address")}
        render={({ field }) => (
          <FormItem className="md:col-span-2">
            <FormLabel>نشانی</FormLabel>
            <FormControl>
              <Textarea
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="نشانی کامل محل سکونت"
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
