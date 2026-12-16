/**
 * PREVIEW-ONLY in-memory backend — dev-only, clearly labeled in the UI.
 *
 * Implements exactly the same command signatures and semantics as lib.rs
 * (max-id assignment, snake_case struct fields, `entity #N not found` error
 * strings) against mutable in-memory state seeded from sample-data.ts.
 * It exists so the interface can be demonstrated in a plain browser; it is
 * unreachable in production builds (guarded by `import.meta.env.DEV`).
 */

import type { TauriCommandArgs, TauriCommands } from "@/services/tauri/commands";
import {
  SAMPLE_CARS,
  SAMPLE_CONTRACTS,
  SAMPLE_PAYMENTS,
  SAMPLE_PEOPLE,
  buildContractSummaries,
} from "./sample-data";

interface PreviewState {
  people: typeof SAMPLE_PEOPLE;
  cars: typeof SAMPLE_CARS;
  payments: typeof SAMPLE_PAYMENTS;
  contracts: typeof SAMPLE_CONTRACTS;
}

const state: PreviewState = {
  people: SAMPLE_PEOPLE.map((p) => ({ ...p })),
  cars: SAMPLE_CARS.map((c) => ({ ...c })),
  payments: SAMPLE_PAYMENTS.map((p) => ({ ...p })),
  contracts: SAMPLE_CONTRACTS.map((c) => ({ ...c })),
};

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function nextId(ids: number[]): number {
  return ids.reduce((max, id) => Math.max(max, id), 0) + 1;
}

function notFound(entity: string, id: number): never {
  throw new Error(`${entity} #${id} not found`);
}

export async function handlePreviewCommand<K extends keyof TauriCommands>(
  command: K,
  args: TauriCommandArgs[K] | undefined,
): Promise<TauriCommands[K]> {
  await delay(180 + Math.random() * 220);

  switch (command) {
    case "list_contracts": {
      return buildContractSummaries(
        state.contracts,
        state.people,
        state.cars,
      ) as TauriCommands[K];
    }

    case "create_person": {
      const payload = (args as TauriCommandArgs["create_person"]).person;
      const id = nextId(state.people.map((p) => p.id));
      state.people.push({ id, ...payload });
      return id as TauriCommands[K];
    }

    case "create_car": {
      const payload = (args as TauriCommandArgs["create_car"]).car;
      const id = nextId(state.cars.map((c) => c.id));
      state.cars.push({ id, ...payload });
      return id as TauriCommands[K];
    }

    case "create_payment": {
      const payload = (args as TauriCommandArgs["create_payment"]).payment;
      const id = nextId(state.payments.map((p) => p.id));
      state.payments.push({ id, ...payload });
      return id as TauriCommands[K];
    }

    case "create_contract": {
      const payload = (args as TauriCommandArgs["create_contract"]).contract;
      const id = nextId(state.contracts.map((c) => c.id));
      state.contracts.push({ id, ...payload });
      return id as TauriCommands[K];
    }

    case "update_payment_status": {
      const { paymentId, status } = args as TauriCommandArgs["update_payment_status"];
      const payment = state.payments.find((p) => p.id === paymentId);
      if (!payment) notFound("payment", paymentId);
      payment.status = status;
      return null as TauriCommands[K];
    }

    case "update_contract_status": {
      const { contractId, status } = args as TauriCommandArgs["update_contract_status"];
      const contract = state.contracts.find((c) => c.id === contractId);
      if (!contract) notFound("contract", contractId);
      contract.status = status;
      return null as TauriCommands[K];
    }

    case "get_person": {
      const { id } = args as TauriCommandArgs["get_person"];
      const person = state.people.find((p) => p.id === id);
      if (!person) notFound("person", id);
      return { ...person } as TauriCommands[K];
    }

    case "get_car": {
      const { id } = args as TauriCommandArgs["get_car"];
      const car = state.cars.find((c) => c.id === id);
      if (!car) notFound("car", id);
      return { ...car } as TauriCommands[K];
    }

    case "get_contract": {
      const { id } = args as TauriCommandArgs["get_contract"];
      const contract = state.contracts.find((c) => c.id === id);
      if (!contract) notFound("contract", id);
      return { ...contract } as TauriCommands[K];
    }

    default: {
      throw new Error(`Preview backend does not implement command "${String(command)}"`);
    }
  }
}

/** True when preview mode is active (URL flag or session-persisted flag). */
export function isPreviewModeActive(): boolean {
  return (
    typeof window !== "undefined" &&
    import.meta.env.DEV &&
    previewFlagActive()
  );
}

function previewFlagActive(): boolean {
  if (new URLSearchParams(window.location.search).has("preview")) return true;
  const hash = window.location.hash;
  const queryStart = hash.indexOf("?");
  if (queryStart >= 0 && new URLSearchParams(hash.slice(queryStart + 1)).has("preview")) {
    return true;
  }
  try {
    return window.sessionStorage.getItem("dealership.preview.active") === "1";
  } catch {
    return false;
  }
}
