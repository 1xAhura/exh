/**
 * People page: register a person (real `create_person` command), inspect a
 * person by id (real `get_person`), and review records known on this device.
 *
 * Honesty note (shown in the UI): the backend exposes no list command for
 * people, so the "known" list is the local directory cache — records created
 * or fetched from this device.
 */

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Search, UserRound, Users } from "lucide-react";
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
import { PersonFields } from "@/features/people/components/person-form-fields";
import { PersonCard } from "@/features/people/components/person-card";
import {
  EMPTY_PERSON_FORM_DEFAULTS,
  personFormSchema,
} from "@/features/people/schemas/person.schema";
import { useCreatePerson, usePerson } from "@/features/people/hooks/use-person";
import { useDirectoryStore } from "@/stores/directory.store";
import { normalizeDigits } from "@/lib/formatters/digits";
import { formatCount } from "@/lib/formatters/money";

/** Page-level schema: the flat person schema nested under a stable root key. */
const peoplePageSchema = z.object({ person: personFormSchema });
type PeoplePageValues = z.infer<typeof peoplePageSchema>;

export function PeoplePage() {
  const people = useDirectoryStore((s) => s.people);
  const known = React.useMemo(
    () => Object.values(people).sort((a, b) => b.id - a.id),
    [people],
  );

  const form = useForm<PeoplePageValues>({
    resolver: zodResolver(peoplePageSchema),
    defaultValues: { person: { ...EMPTY_PERSON_FORM_DEFAULTS } },
  });

  const createPerson = useCreatePerson({
    onSuccess: () => form.reset({ person: { ...EMPTY_PERSON_FORM_DEFAULTS } }),
  });

  const submit = form.handleSubmit((values) => createPerson.mutate(values.person));

  return (
    <div className="space-y-6">
      <PageHeader
        title="اشخاص"
        description="ثبت خریداران و فروشندگان قراردادها و مراجعه به اطلاعات آن‌ها"
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>ثبت شخص جدید</CardTitle>
            <CardDescription>
              اطلاعات از قرارداد کاغذی استخراج می‌شود؛ همهٔ فیلدها در بک‌اند
              اختیاری هستند اما نام را برای شناسایی طرف قرارداد لازم است.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={submit} className="space-y-4">
                <PersonFields control={form.control} baseName="person" />
                <div className="flex items-center gap-2">
                  <Button type="submit" disabled={createPerson.isPending}>
                    <UserRound className="size-4" aria-hidden />
                    {createPerson.isPending ? "در حال ثبت…" : "ثبت شخص"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => form.reset({ person: { ...EMPTY_PERSON_FORM_DEFAULTS } })}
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
          <h2 className="text-sm font-semibold">
            اشخاص ثبت‌شده از این دستگاه
          </h2>
          <span className="text-xs text-muted-foreground">
            {formatCount(known.length)} رکورد
          </span>
        </div>
        <InfoAlert>
          بک‌اند فعلی فهرست کامل اشخاص را ارائه نمی‌دهد؛ این فهرست، «کِش محلی»
          رکوردهایی است که از این دستگاه ثبت یا واکشی شده‌اند. برای دیدن رکورد
          دیگران، شناسه را در کادر «بررسی با شناسه» وارد کنید.
        </InfoAlert>
        {known.length === 0 ? (
          <EmptyState
            icon={<Users />}
            title="فهرست محلی خالی است"
            description="با ثبت اولین شخص، رکورد در فهرست بالا نمایش داده می‌شود."
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {known.map((person) => (
              <PersonCard key={person.id} person={person} compact />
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
  const { data, isPending, isError, error, refetch } = usePerson(lookupId);

  const parsedId = (() => {
    const parsed = Number(normalizeDigits(rawId).replace(/[^0-9]/g, ""));
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  })();

  return (
    <Card>
      <CardHeader>
        <CardTitle>بررسی با شناسه</CardTitle>
        <CardDescription>
          خواندن مستقیم رکورد از بک‌اند با دستور get_person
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
            aria-label="شناسه شخص"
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
          <PersonCard person={data} compact />
        ) : null}
      </CardContent>
    </Card>
  );
}
