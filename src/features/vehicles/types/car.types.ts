/**
 * Car form view-model and mapping to the backend `CreateCar` payload.
 * Empty strings are converted to null (backend `Option<String>`).
 */

import type { Car, CreateCar } from "@/services/tauri/types";

export interface CarFormValues {
  vehicle_type: string;
  police_registration_number: string;
  engine_number: string;
  chassis_number: string;
  production_year: string;
  color: string;
  license_plate: string;
}

export const EMPTY_CAR_FORM: CarFormValues = {
  vehicle_type: "",
  police_registration_number: "",
  engine_number: "",
  chassis_number: "",
  production_year: "",
  color: "",
  license_plate: "",
};

function orNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

export function carFormToCreateCar(values: CarFormValues): CreateCar {
  return {
    vehicle_type: orNull(values.vehicle_type),
    police_registration_number: orNull(values.police_registration_number),
    engine_number: orNull(values.engine_number),
    chassis_number: orNull(values.chassis_number),
    production_year: orNull(values.production_year),
    color: orNull(values.color),
    license_plate: orNull(values.license_plate),
  };
}

/** Build a backend-shaped Car record right after `create_car` returns an id. */
export function carFromCreation(id: number, payload: CreateCar): Car {
  return { id, ...payload };
}

/** Fallback display for null fields. */
export function carDisplayField(value: string | null): string {
  return value && value.trim() !== "" ? value : "—";
}
