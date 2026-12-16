import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { useCreatePerson } from "@/hooks/use-people";
import { nationalIdField, optionalText, phoneField, requiredText } from "@/utils/schemas";

const personSchema = z.object({
  name: requiredText(120, "نام و نام خانوادگی"),
  father_name: optionalText(120),
  national_id: nationalIdField,
  place_of_issue: optionalText(80),
  phone_number: phoneField,
  address: optionalText(400),
});

export type PersonFormValues = z.input<typeof personSchema>;

/** Side drawer form for registering a person (backend: create_person). */
export function PersonFormDrawer({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (personId: number) => void;
}) {
  const createPerson = useCreatePerson(onCreated);
  const form = useForm<PersonFormValues>({
    resolver: zodResolver(personSchema),
    defaultValues: { name: "", father_name: "", national_id: "", place_of_issue: "", phone_number: "", address: "" },
  });

  const submit = form.handleSubmit((values) => {
    createPerson.mutate(
      {
        name: values.name || null,
        father_name: values.father_name ?? null,
        national_id: values.national_id ?? null,
        place_of_issue: values.place_of_issue ?? null,
        phone_number: values.phone_number ?? null,
        address: values.address ?? null,
      },
      {
        onSuccess: () => {
          form.reset();
          onOpenChange(false);
        },
      },
    );
  });

  const error = (name: keyof PersonFormValues) => form.formState.errors[name]?.message as string | undefined;

  return (
    <Drawer open={open} onOpenChange={(o) => { if (!createPerson.isPending) onOpenChange(o); }}>
      <DrawerContent
        title="افزودن شخص"
        description="مشخصات خریدار یا فروشنده را ثبت کنید. تنها نام الزامی است."
      >
        <form onSubmit={submit} className="space-y-4">
          <Field label="نام و نام خانوادگی" required htmlFor="person-name" error={error("name")}>
            <Input id="person-name" placeholder="مثلاً علی رضایی" {...form.register("name")} invalid={!!error("name")} />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="نام پدر" htmlFor="person-father" error={error("father_name")}>
              <Input id="person-father" {...form.register("father_name")} invalid={!!error("father_name")} />
            </Field>
            <Field label="کد ملی" htmlFor="person-nid" error={error("national_id")} hint="۱۰ رقم؛ صفرهای ابتدایی حفظ می‌شود">
              <Input id="person-nid" dir="ltr" className="text-end" inputMode="numeric" {...form.register("national_id")} invalid={!!error("national_id")} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="محل صدور" htmlFor="person-issue" error={error("place_of_issue")}>
              <Input id="person-issue" placeholder="مثلاً تهران" {...form.register("place_of_issue")} invalid={!!error("place_of_issue")} />
            </Field>
            <Field label="شماره تماس" htmlFor="person-phone" error={error("phone_number")}>
              <Input id="person-phone" dir="ltr" className="text-end" inputMode="numeric" placeholder="09xxxxxxxxx" {...form.register("phone_number")} invalid={!!error("phone_number")} />
            </Field>
          </div>

          <Field label="نشانی" htmlFor="person-address" error={error("address")}>
            <Textarea id="person-address" rows={3} {...form.register("address")} invalid={!!error("address")} />
          </Field>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={createPerson.isPending}>
              انصراف
            </Button>
            <Button type="submit" loading={createPerson.isPending}>
              ثبت شخص
            </Button>
          </div>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
