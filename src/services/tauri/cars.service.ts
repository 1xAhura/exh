/**
 * Car commands — mirrors the car commands in lib.rs:
 * `list_cars`, `create_car`, `update_car`, `delete_car`, `get_car`.
 */

import type { Car, CarSummary, CreateCar } from "@/types/domain";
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
