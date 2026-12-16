/**
 * Party reference block: "register new person" vs "use existing id" for a
 * contract party (seller or buyer). Existing ids are verified with the REAL
 * get_person command before they can be used.
 */

import * as React from "react";
import { useWatch, useFormContext } from "react-hook-form";
import type { Control, FieldPath, FieldValues, PathValue } from "react-hook-form";
import { Search, UserPlus, Users } from "lucide-react";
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
import { PersonFields } from "@/features/people/components/person-form-fields";
import { PersonCard } from "@/features/people/components/person-card";
import { usePerson } from "@/features/people/hooks/use-person";
import { useDirectoryStore } from "@/stores/directory.store";
import { LoadingBlock } from "@/components/common/loading-block";
import { cn } from "@/lib/utils";

interface PersonRefBlockProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  /** «فروشنده» or «خریدار» — used for labels and aria. */
  roleLabel: string;
  /** Name of the 'new' | 'existing' switch field in the form tree. */
  sourceName: string;
  /** Name of the existing-id field. */
  idName: string;
  /** Base name of the PersonFormValues sub-object. */
  newBaseName: string;
}

export function PersonRefBlock<TFieldValues extends FieldValues>({
  control,
  roleLabel,
  sourceName,
  idName,
  newBaseName,
}: PersonRefBlockProps<TFieldValues>) {
  const path = (name: string) => name as FieldPath<TFieldValues>;
  const source = useWatch({ control, name: path(sourceName) }) as "new" | "existing";
  const existingId = useWatch({ control, name: path(idName) }) as number | null;
  const { setValue } = useFormContext<TFieldValues>();
  const people = useDirectoryStore((s) => s.people);

  const [inspectedId, setInspectedId] = React.useState<number | null>(null);
  const lookupId =
    source === "existing" && inspectedId != null && inspectedId > 0
      ? inspectedId
      : null;
  const personQuery = usePerson(lookupId);

  const knownPeople = React.useMemo(
    () =>
      Object.values(people)
        .sort((a, b) => b.id - a.id)
        .slice(0, 50),
    [people],
  );

  return (
    <div className="space-y-3">
      <FormField
        control={control}
        name={path(sourceName)}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="sr-only">نحوه ثبت {roleLabel}</FormLabel>
            <RadioGroup
              value={field.value}
              onValueChange={field.onChange}
              className="flex flex-wrap gap-2"
            >
              {(
                [
                  { value: "new", label: `ثبت ${roleLabel} جدید`, icon: UserPlus },
                  { value: "existing", label: `انتخاب ${roleLabel} موجود`, icon: Users },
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
        <PersonFields control={control} baseName={newBaseName} />
      ) : (
        <div className="space-y-3 rounded-md border border-dashed p-3">
          <div className="flex flex-wrap items-end gap-2">
            <FormField
              control={control}
              name={path(idName)}
              render={({ field }) => (
                <FormItem className="w-36">
                  <FormLabel>شناسه {roleLabel}</FormLabel>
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
                      placeholder="مثلاً ۳"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="button"
              variant="outline"
              className="mb-0"
              disabled={existingId == null || existingId < 1}
              onClick={() => setInspectedId(existingId)}
            >
              <Search className="size-4" aria-hidden />
              بررسی رکورد
            </Button>
            {knownPeople.length > 0 ? (
              <Select
                value={existingId != null ? String(existingId) : undefined}
                onValueChange={(value) => {
                  const id = Number(value);
                  // Set the id and trigger inspection automatically.
                  setValue(path(idName), id as PathValue<TFieldValues, FieldPath<TFieldValues>>, { shouldValidate: true });
                  setInspectedId(id);
                }}
              >
                <SelectTrigger className="w-56">
                  <SelectValue placeholder="از فهرست محلی…" />
                </SelectTrigger>
                <SelectContent>
                  {knownPeople.map((person) => (
                    <SelectItem key={person.id} value={String(person.id)}>
                      {person.name ?? `شخص #${person.id}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : null}
          </div>
          {lookupId != null && personQuery.isPending ? (
            <LoadingBlock rows={2} />
          ) : null}
          {lookupId != null && personQuery.isError ? (
            <p className="text-xs text-destructive">
              خواندن رکورد با شناسه {lookupId} ناموفق بود؛ شناسه را بررسی کنید.
            </p>
          ) : null}
          {lookupId != null && personQuery.data ? (
            <PersonCard person={personQuery.data} compact />
          ) : null}
        </div>
      )}
    </div>
  );
}
