/**
 * Car commands — mirrors the car commands in lib.rs:
 * `list_cars`, `create_car`, `update_car`, `delete_car`, `get_car`,
 * `update_car_ownership`, `update_car_inventory_status`, `get_owned_cars`,
 * `get_inventory_cars`.
 */

import type { Car, CarOwnership, CarSummary, CreateCar, InventoryCarSummary, InventoryStatus } from "@/types/domain";
import { invoke } from "./invoke";

export function listCars(): Promise<CarSummary[]> {
  return invoke<CarSummary[]>("list_cars", {});
}

export function createCar(car: CreateCar): Promise<number> {
  return invoke<number>("create_car", { car });
}

/** Full-record update: `updated_car` is the complete Car including its id. */
export function updateCar(car: Car): Promise<void> {
  return invoke<void>("update_car", { updatedCar: car });
}

export function deleteCar(id: number): Promise<void> {
  return invoke<void>("delete_car", { id });
}

export function getCar(id: number): Promise<Car> {
  return invoke<Car>("get_car", { id });
}

/** Ownership-only update (backend update_car_ownership) — asset vs consignment. */
export function updateCarOwnership(id: number, carOwnership: CarOwnership): Promise<void> {
  return invoke<void>("update_car_ownership", { id, carOwnership });
}

/** Inventory-status-only update (backend update_car_inventory_status). */
export function updateCarInventoryStatus(id: number, inventoryStatus: InventoryStatus): Promise<void> {
  return invoke<void>("update_car_inventory_status", { id, inventoryStatus });
}

/** Full records of dealership assets — Owned cars that are still InStock (get_owned_cars). */
export function getOwnedCars(): Promise<Car[]> {
  return invoke<Car[]>("get_owned_cars");
}

/** Summary records of the current sale inventory — every car still InStock,
 *  Owned and Consigned alike, with its purchase price (get_inventory_cars). */
export function getInventoryCars(): Promise<InventoryCarSummary[]> {
  return invoke<InventoryCarSummary[]>("get_inventory_cars");
}
