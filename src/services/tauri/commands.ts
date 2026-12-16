/**
 * Central, strongly-typed gateway for every Tauri command.
 *
 * Every backend call in the application goes through `invokeCommand`. Command
 * names, argument shapes and return types are declared once in
 * `TauriCommands` and validated by the compiler, so a typo in a command name
 * or argument object becomes a TypeScript error instead of a runtime failure.
 *
 * Argument naming: Tauri v2 converts snake_case Rust command parameters to
 * camelCase on the JS side (e.g. `payment_id` -> `paymentId`). Struct fields
 * inside those arguments keep snake_case, mirroring serde defaults. Both rules
 * are verified against lib.rs and encoded below.
 *
 * The wrapper also powers two non-desktop modes:
 * - Preview mode (`?preview=1` in a plain browser during development) routes
 *   calls to an in-memory sample backend that is clearly labeled in the UI.
 *   It is dev-only and never ships in production builds.
 * - Without Tauri and without preview mode, calls reject with a clear Persian
 *   error instead of silently pretending success.
 */

import { invoke } from "@tauri-apps/api/core";
import type {
  Car,
  Contract,
  ContractStatus,
  ContractSummary,
  CreateCar,
  CreateContract,
  CreatePayment,
  CreatePerson,
  PaymentStatus,
  Person,
} from "./types";
import { BackendCommandError, TauriUnavailableError } from "./errors";

export interface TauriCommands {
  /** args: none */
  list_contracts: ContractSummary[];
  /** args: { person: CreatePerson } */
  create_person: number;
  /** args: { car: CreateCar } */
  create_car: number;
  /** args: { contract: CreateContract } */
  create_contract: number;
  /** args: { payment: CreatePayment } */
  create_payment: number;
  /** args: { paymentId: number; status: PaymentStatus } */
  update_payment_status: null;
  /** args: { contractId: number; status: ContractStatus } */
  update_contract_status: null;
  /** args: { id: number } */
  get_person: Person;
  /** args: { id: number } */
  get_car: Car;
  /** args: { id: number } */
  get_contract: Contract;
}

/** Exact argument objects for each command (camelCase per Tauri v2). */
export interface TauriCommandArgs {
  list_contracts: undefined;
  create_person: { person: CreatePerson };
  create_car: { car: CreateCar };
  create_contract: { contract: CreateContract };
  create_payment: { payment: CreatePayment };
  update_payment_status: { paymentId: number; status: PaymentStatus };
  update_contract_status: { contractId: number; status: ContractStatus };
  get_person: { id: number };
  get_car: { id: number };
  get_contract: { id: number };
}

export const isTauriEnvironment = (): boolean =>
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

const PREVIEW_FLAG_KEY = "dealership.preview.active";

function previewFlagInUrl(): boolean {
  if (new URLSearchParams(window.location.search).has("preview")) return true;
  const hash = window.location.hash;
  const queryStart = hash.indexOf("?");
  if (queryStart >= 0 && new URLSearchParams(hash.slice(queryStart + 1)).has("preview")) {
    return true;
  }
  return false;
}

/**
 * Preview mode is opted in explicitly via the URL flag and then kept for the
 * tab session so internal router navigation cannot silently drop it.
 * Dev-only by contract (callers also check import.meta.env.DEV).
 */
export const isPreviewModeActive = (): boolean => {
  if (typeof window === "undefined") return false;
  if (previewFlagInUrl()) {
    try {
      window.sessionStorage.setItem(PREVIEW_FLAG_KEY, "1");
    } catch {
      /* sessionStorage unavailable */
    }
    return true;
  }
  try {
    return window.sessionStorage.getItem(PREVIEW_FLAG_KEY) === "1";
  } catch {
    return false;
  }
};

const DEV_MODE: boolean = import.meta.env.DEV;

/**
 * Invoke a backend command with compile-time checked name/args/return type.
 * See the module doc comment for environment behavior.
 */
export async function invokeCommand<K extends keyof TauriCommands>(
  command: K,
  args?: TauriCommandArgs[K],
): Promise<TauriCommands[K]> {
  if (isTauriEnvironment()) {
    try {
      const result = await invoke<unknown>(command, args as Record<string, unknown> | undefined);
      return result as TauriCommands[K];
    } catch (error) {
      // Tauri rejects `Result<T, String>` errors with the raw string.
      if (typeof error === "string") throw new BackendCommandError(command, error);
      if (error instanceof Error) {
        // IPC transport errors surface as Error instances; keep them typed.
        throw new BackendCommandError(command, error.message);
      }
      throw new BackendCommandError(command, String(error));
    }
  }

  if (DEV_MODE && isPreviewModeActive()) {
    const preview = await import("./preview/mock-backend");
    return preview.handlePreviewCommand<K>(command, args);
  }

  throw new TauriUnavailableError();
}
