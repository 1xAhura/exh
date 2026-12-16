/**
 * Person hooks: creation mutation (writes through to the directory cache)
 * and single-person query.
 */

import { useMutation, useQuery, keepPreviousData } from "@tanstack/react-query";
import { toast } from "@/components/ui/toaster";
import { personService, toUserMessage } from "@/services/tauri";
import type { Person } from "@/services/tauri/types";
import { useDirectoryStore } from "@/stores/directory.store";
import {
  personFormToCreatePerson,
  personFromCreation,
  type PersonFormValues,
} from "@/features/people/types/person.types";
import { formatCount } from "@/lib/formatters/money";

export function useCreatePerson(options?: {
  onSuccess?: (person: Person) => void;
  silent?: boolean;
}) {
  const upsertPerson = useDirectoryStore((s) => s.upsertPerson);

  return useMutation<number, unknown, PersonFormValues>({
    mutationFn: async (values) => personService.createPerson(personFormToCreatePerson(values)),
    onSuccess: (id, values) => {
      const person = personFromCreation(id, personFormToCreatePerson(values));
      upsertPerson(person);
      if (!options?.silent) {
        toast.success(`شخص با شناسه ${formatCount(id)} در سامانه ثبت شد.`);
      }
      options?.onSuccess?.(person);
    },
    onError: (error) => {
      console.error("create_person failed:", error);
      if (!options?.silent) {
        toast.error(toUserMessage(error));
      }
    },
  });
}

export function usePerson(id: number | null, options?: { enabled?: boolean }) {
  const enabled = (options?.enabled ?? true) && id != null;
  return useQuery<Person, unknown>({
    queryKey: ["person", id],
    queryFn: () => personService.fetchPerson(id as number),
    enabled,
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  });
}
