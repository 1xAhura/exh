/**
 * Vehicle hooks: creation mutation (writes through to the directory cache)
 * and single-vehicle query.
 */

import { useMutation, useQuery, keepPreviousData } from "@tanstack/react-query";
import { toast } from "@/components/ui/toaster";
import { carService, toUserMessage } from "@/services/tauri";
import type { Car, CreateCar } from "@/services/tauri/types";
import { useDirectoryStore } from "@/stores/directory.store";
import { carFromCreation, type CarFormValues } from "@/features/vehicles/types/car.types";
import { carFormToCreateCar } from "@/features/vehicles/types/car.types";
import { formatCount } from "@/lib/formatters/money";

export function useCreateCar(options?: {
  onSuccess?: (car: Car) => void;
  silent?: boolean;
}) {
  const upsertCar = useDirectoryStore((s) => s.upsertCar);

  return useMutation<number, unknown, CarFormValues>({
    mutationFn: async (values) => {
      const payload = carFormToCreateCar(values);
      const id = await carService.createCar(payload);
      return id;
    },
    onSuccess: (id, values) => {
      const payload = carFormToCreateCar(values);
      const car = carFromCreation(id, payload);
      upsertCar(car);
      if (!options?.silent) {
        toast.success(`وسیله نقلیه با شناسه ${formatCount(id)} در سامانه ثبت شد.`);
      }
      options?.onSuccess?.(car);
    },
    onError: (error) => {
      console.error("create_car failed:", error);
      if (!options?.silent) {
        toast.error(toUserMessage(error));
      }
    },
  });
}

export function useCar(id: number | null, options?: { enabled?: boolean }) {
  const enabled = (options?.enabled ?? true) && id != null;
  return useQuery<Car, unknown>({
    queryKey: ["car", id],
    queryFn: () => carService.fetchCar(id as number),
    enabled,
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  });
}

/** Real backend read used by "inspect by id" flows. */
export type { CreateCar };
