/**
 * Data hooks for people. The backend (list_people) is the source of truth
 * for the directory; get_person provides full records for detail views.
 * The session store remains a cache of full records fetched or created here.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { getPerson, createPerson, updatePerson, deletePerson, listPeople } from "@/services/tauri/people.service";
import type { CreatePerson, Person } from "@/types/domain";
import { queryKeys } from "@/lib/query-client";
import { sessionPeople, useSessionStore } from "@/stores/session-store";
import { toastError, toastSuccess } from "@/stores/toast-store";

/** Full people directory from the backend (list_people). */
export function usePeople() {
  return useQuery({
    queryKey: queryKeys.people,
    queryFn: listPeople,
  });
}

/** Known people in this session (full records created or fetched through the app). */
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
      qc.invalidateQueries({ queryKey: queryKeys.people });
      qc.invalidateQueries({ queryKey: queryKeys.contracts });
      toastSuccess("شخص جدید ثبت شد", `شناسه شخص: ${id}`);
      onCreated?.(id);
    },
    onError: (error: Error) => {
      toastError("ثبت شخص ناموفق بود", error.message);
    },
  });
}

/** Full-record update (update_person). The drawer submits a complete Person. */
export function useUpdatePerson(onSaved?: () => void) {
  const addPerson = useSessionStore((s) => s.addPerson);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (person: Person) => updatePerson(person),
    onSuccess: (_data, person) => {
      addPerson(person);
      qc.invalidateQueries({ queryKey: queryKeys.people });
      qc.invalidateQueries({ queryKey: queryKeys.person(person.id) });
      qc.invalidateQueries({ queryKey: queryKeys.contracts });
      toastSuccess("مشخصات شخص به‌روزرسانی شد", `شناسه شخص: ${person.id}`);
      onSaved?.();
    },
    onError: (error: Error) => {
      toastError("به‌روزرسانی شخص ناموفق بود", error.message);
    },
  });
}

export function useDeletePerson(onDeleted?: () => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deletePerson(id),
    onSuccess: (_data, id) => {
      qc.removeQueries({ queryKey: queryKeys.person(id) });
      qc.invalidateQueries({ queryKey: queryKeys.people });
      // Deleting a person referenced by a contract breaks list_contracts;
      // refresh contract views so the user sees the real state.
      qc.invalidateQueries({ queryKey: queryKeys.contracts });
      toastSuccess("شخص حذف شد", `شناسه شخص: ${id}`);
      onDeleted?.();
    },
    onError: (error: Error) => {
      toastError("حذف شخص ناموفق بود", error.message);
    },
  });
}
