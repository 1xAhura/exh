/**
 * Vehicle domain service — exact wrappers over `create_car` and `get_car`.
 * The backend exposes no list/delete/update operations for cars.
 */

import { invokeCommand } from "./commands";
import type { Car, CreateCar } from "./types";

/** Register a new vehicle; resolves with the backend-assigned id. */
export async function createCar(payload: CreateCar): Promise<number> {
  return invokeCommand("create_car", { car: payload });
}

/** Fetch a vehicle by id (real backend read). */
export async function fetchCar(id: number): Promise<Car> {
  return invokeCommand("get_car", { id });
}
