/**
 * Data hooks for people. The session store is the source for "known people"
 * lists; the backend is the source of truth for individual records.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { getPerson, createPerson } from "@/services/tauri/people.service";
import type { CreatePerson, Person } from "@/types/domain";
import { queryKeys } from "@/lib/query-client";
import { sessionPeople, useSessionStore } from "@/stores/session-store";
import { toastError, toastSuccess } from "@/stores/toast-store";

/** Known people in this session (created or fetched through the app). */
export function useKnownPeople(): Person[] {
  const people = useSessionStore((s) => s.people);
  return useMemo(() => sessionPeople(people), [people]);
}

export function usePerson(id: number | null) {
  return useQuery({
    queryKey: queryKeys.person(id ?? -1),
    queryFn: () => getPerson(id as number),
    enabled: id !== null,
    retry: false,
  });
}

/** Fetches a person by id and, on success, remembers them in the session. */
export function usePersonLookup() {
  const addPerson = useSessionStore((s) => s.addPerson);
  return useCallback(
    async (id: number) => {
      const person = await getPerson(id);
      addPerson(person);
      return person;
    },
    [addPerson],
  );
}

export function useCreatePerson(onCreated?: (personId: number) => void) {
  const addPerson = useSessionStore((s) => s.addPerson);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (person: CreatePerson) => createPerson(person),
    onSuccess: async (id) => {
      try {
        const stored = await getPerson(id);
        addPerson(stored);
      } catch {
        // Backend returned an id it cannot read back; surface a soft warning.
        toastError("شخص ثبت شد اما بازخوانی اطلاعات ناموفق بود", `شناسه: ${id}`);
      }
      qc.invalidateQueries({ queryKey: queryKeys.contracts });
      toastSuccess("شخص جدید ثبت شد", `شناسه شخص: ${id}`);
      onCreated?.(id);
    },
    onError: (error: Error) => {
      toastError("ثبت شخص ناموفق بود", error.message);
    },
  });
}
