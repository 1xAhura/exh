/**
 * Data hooks for cars. Mirrors the people hooks; no list command exists on
 * the backend, so known cars come from the session store.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { createCar, getCar } from "@/services/tauri/cars.service";
import type { Car, CreateCar } from "@/types/domain";
import { queryKeys } from "@/lib/query-client";
import { sessionCars, useSessionStore } from "@/stores/session-store";
import { toastError, toastSuccess } from "@/stores/toast-store";

export function useKnownCars(): Car[] {
  const cars = useSessionStore((s) => s.cars);
  return useMemo(() => sessionCars(cars), [cars]);
}

export function useCar(id: number | null) {
  return useQuery({
    queryKey: queryKeys.car(id ?? -1),
    queryFn: () => getCar(id as number),
    enabled: id !== null,
    retry: false,
  });
}

export function useCarLookup() {
  const addCar = useSessionStore((s) => s.addCar);
  return useCallback(
    async (id: number) => {
      const car = await getCar(id);
      addCar(car);
      return car;
    },
    [addCar],
  );
}

export function useCreateCar(onCreated?: (carId: number) => void) {
  const addCar = useSessionStore((s) => s.addCar);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (car: CreateCar) => createCar(car),
    onSuccess: async (id) => {
      try {
        const stored = await getCar(id);
        addCar(stored);
      } catch {
        toastError("خودرو ثبت شد اما بازخوانی اطلاعات ناموفق بود", `شناسه: ${id}`);
      }
      qc.invalidateQueries({ queryKey: queryKeys.contracts });
      toastSuccess("خودرو جدید ثبت شد", `شناسه خودرو: ${id}`);
      onCreated?.(id);
    },
    onError: (error: Error) => {
      toastError("ثبت خودرو ناموفق بود", error.message);
    },
  });
}
