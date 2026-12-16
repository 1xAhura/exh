/**
 * Car commands — mirrors `create_car` and `get_car` in lib.rs.
 *
 * Not supported by the backend: listing all cars, updating, deleting.
 */

import type { Car, CreateCar } from "@/types/domain";
import { invoke } from "./invoke";

export function createCar(car: CreateCar): Promise<number> {
  return invoke<number>("create_car", { car });
}

export function getCar(id: number): Promise<Car> {
  return invoke<Car>("get_car", { id });
}
