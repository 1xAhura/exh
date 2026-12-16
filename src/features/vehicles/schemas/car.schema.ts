/**
 * Car form schemas (zod). The base schema mirrors the backend's all-optional
 * `CreateCar` fields; the contract variant additionally requires the vehicle
 * type because `list_contracts` renders it.
 */

import { z } from "zod";
import { TEXT_LIMITS } from "@/types/common";
import type { CarFormValues } from "../types/car.types";

export const carFormSchema = z.object({
  vehicle_type: z.string().max(TEXT_LIMITS.medium),
  police_registration_number: z.string().max(TEXT_LIMITS.short),
  engine_number: z.string().max(TEXT_LIMITS.short),
  chassis_number: z.string().max(TEXT_LIMITS.medium),
  production_year: z.string().max(8),
  color: z.string().max(TEXT_LIMITS.short),
  license_plate: z.string().max(TEXT_LIMITS.short),
});

/** Contract-grade car: the vehicle type must be present. */
export function makeContractCarSchema() {
  return carFormSchema.extend({
    vehicle_type: z
      .string()
      .min(1, "نوع وسیله نقلیه را وارد کنید.")
      .max(TEXT_LIMITS.medium),
  });
}

export type CarFormSchemaValues = z.infer<typeof carFormSchema>;

export const EMPTY_CAR_FORM_DEFAULTS: CarFormSchemaValues = {
  vehicle_type: "",
  police_registration_number: "",
  engine_number: "",
  chassis_number: "",
  production_year: "",
  color: "",
  license_plate: "",
};

export type CarFormInput = CarFormValues;
