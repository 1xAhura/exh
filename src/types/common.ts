/**
 * Shared primitive types used across the app.
 * Backend DTO types live in `services/tauri/types.ts`; these are the
 * transport-level primitives both layers agree on.
 */

/** chrono `NaiveDate` serializes to ISO-8601 "YYYY-MM-DD". */
export type IsoDate = string;

/** chrono `NaiveTime` serializes to "HH:MM:SS" (optionally with fraction). */
export type IsoTime = string;

/** Persian-labeled generic entity id (Rust `u32` transported as JSON number). */
export type EntityId = number;

/** Restrained upper bound for text inputs (backend strings are unbounded). */
export const TEXT_LIMITS = {
  short: 80,
  medium: 120,
  long: 500,
  id: 12,
  phone: 14,
} as const;
