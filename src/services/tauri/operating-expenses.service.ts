/**
 * Operating expense commands — mirrors the operating-expense commands in
 * lib.rs: `list_operating_expenses`, `create_operating_expense`,
 * `update_operating_expense`, `delete_operating_expense`.
 *
 * Operating expenses are the dealership's ongoing costs (oil, wages, rent,
 * ...). The backend deducts their total from the contract profits in
 * get_dealership_profit_summary.
 */

import type { CreateOperatingExpense, OperatingExpense } from "@/types/domain";
import { invoke } from "./invoke";

export function listOperatingExpenses(): Promise<OperatingExpense[]> {
  return invoke<OperatingExpense[]>("list_operating_expenses", {});
}

export function createOperatingExpense(expense: CreateOperatingExpense): Promise<number> {
  return invoke<number>("create_operating_expense", { expense });
}

/** Full-record update (update_operating_expense takes updated_expense). */
export function updateOperatingExpense(expense: OperatingExpense): Promise<void> {
  return invoke<void>("update_operating_expense", { updatedExpense: expense });
}

export function deleteOperatingExpense(id: number): Promise<void> {
  return invoke<void>("delete_operating_expense", { id });
}
