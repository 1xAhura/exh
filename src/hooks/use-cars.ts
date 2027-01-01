/**
 * Data hooks for cars. The backend (list_cars) is the source of truth for
 * the inventory; get_car provides full records for detail views.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { createCar, getCar, updateCar, deleteCar, listCars, updateCarOwnership, updateCarInventoryStatus, getOwnedCars, getInventoryCars } from "@/services/tauri/cars.service";
import type { Car, CarOwnership, CreateCar, InventoryStatus } from "@/types/domain";
import { queryKeys } from "@/lib/query-client";
import { sessionCars, useSessionStore } from "@/stores/session-store";
import { toastError, toastSuccess } from "@/stores/toast-store";

/** Full car inventory from the backend (list_cars). */
export function useCars() {
  return useQuery({
    queryKey: queryKeys.cars,
    queryFn: listCars,
  });
}

/**
 * Dealership assets (get_owned_cars): cars with ownership Owned that are
 * still InStock. Consigned cars are part of the sale inventory but never
 * part of the dealership's assets.
 */
export function useOwnedCars() {
  return useQuery({
    queryKey: queryKeys.ownedCars,
    queryFn: getOwnedCars,
  });
}

/**
 * Inventory report source (get_inventory_cars): every car that is still
 * InStock, whatever its ownership — the current sale inventory.
 */
export function useInventoryCars() {
  return useQuery({
    queryKey: queryKeys.inventoryCars,
    queryFn: getInventoryCars,
  });
}

/** Known cars in this session (full records created or fetched through the app). */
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
      qc.invalidateQueries({ queryKey: queryKeys.cars });
      qc.invalidateQueries({ queryKey: queryKeys.inventoryCars });
      qc.invalidateQueries({ queryKey: queryKeys.contracts });
      toastSuccess("خودرو جدید ثبت شد", `شناسه خودرو: ${id}`);
      onCreated?.(id);
    },
    onError: (error: Error) => {
      toastError("ثبت خودرو ناموفق بود", error.message);
    },
  });
}

/** Full-record update (update_car). The drawer submits a complete Car. */
export function useUpdateCar(onSaved?: () => void) {
  const addCar = useSessionStore((s) => s.addCar);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (car: Car) => updateCar(car),
    onSuccess: (_data, car) => {
      addCar(car);
      qc.invalidateQueries({ queryKey: queryKeys.cars });
      qc.invalidateQueries({ queryKey: queryKeys.inventoryCars });
      qc.invalidateQueries({ queryKey: queryKeys.car(car.id) });
      // The car's purchase price feeds every contract's profit report —
      // drop the cached reports so contract pages show the latest values.
      qc.invalidateQueries({ queryKey: queryKeys.contractProfitPrefix });
      qc.invalidateQueries({ queryKey: queryKeys.profitSummary });
      qc.invalidateQueries({ queryKey: queryKeys.contracts });
      toastSuccess("مشخصات خودرو به‌روزرسانی شد", `شناسه خودرو: ${car.id}`);
      onSaved?.();
    },
    onError: (error: Error) => {
      toastError("به‌روزرسانی خودرو ناموفق بود", error.message);
    },
  });
}

export function useDeleteCar(onDeleted?: () => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteCar(id),
    onSuccess: (_data, id) => {
      qc.removeQueries({ queryKey: queryKeys.car(id) });
      qc.invalidateQueries({ queryKey: queryKeys.cars });
      qc.invalidateQueries({ queryKey: queryKeys.inventoryCars });
      // Contracts referencing the deleted car now compute differently.
      qc.invalidateQueries({ queryKey: queryKeys.contractProfitPrefix });
      qc.invalidateQueries({ queryKey: queryKeys.profitSummary });
      qc.invalidateQueries({ queryKey: queryKeys.contracts });
      toastSuccess("خودرو حذف شد", `شناسه خودرو: ${id}`);
      onDeleted?.();
    },
    onError: (error: Error) => {
      toastError("حذف خودرو ناموفق بود", error.message);
    },
  });
}

/**
 * Ownership-only update (update_car_ownership) — dealership asset vs
 * consignment. Every car view and the assets query are invalidated so all
 * screens reflect the change immediately.
 */
export function useUpdateCarOwnership() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, carOwnership }: { id: number; carOwnership: CarOwnership }) =>
      updateCarOwnership(id, carOwnership),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.cars });
      qc.invalidateQueries({ queryKey: queryKeys.car(id) });
      qc.invalidateQueries({ queryKey: queryKeys.ownedCars });
      qc.invalidateQueries({ queryKey: queryKeys.inventoryCars });
      toastSuccess("مالکیت خودرو به‌روزرسانی شد", `شناسه خودرو: ${id}`);
    },
    onError: (error: Error) => {
      toastError("به‌روزرسانی مالکیت خودرو ناموفق بود", error.message);
    },
  });
}

/**
 * Inventory-status-only update (update_car_inventory_status). Contract
 * creation marks the sold car this way — and any dealership-owned vehicle
 * consumed as trade-in payment; the detail dialog allows manual corrections.
 */
export function useUpdateCarInventoryStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, inventoryStatus }: { id: number; inventoryStatus: InventoryStatus }) =>
      updateCarInventoryStatus(id, inventoryStatus),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.cars });
      qc.invalidateQueries({ queryKey: queryKeys.car(id) });
      qc.invalidateQueries({ queryKey: queryKeys.ownedCars });
      qc.invalidateQueries({ queryKey: queryKeys.inventoryCars });
      toastSuccess("وضعیت موجودی خودرو به‌روزرسانی شد", `شناسه خودرو: ${id}`);
    },
    onError: (error: Error) => {
      toastError("به‌روزرسانی وضعیت موجودی ناموفق بود", error.message);
    },
  });
}
