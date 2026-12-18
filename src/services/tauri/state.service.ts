/**
 * System-level commands — mirrors `save_state` in lib.rs.
 *
 * The backend already autosaves the whole AppState to exh-state.json after
 * every mutating command and reloads it on startup; this explicit command
 * forces a save and returns the file path (useful for diagnostics or a
 * future "save now" button).
 */

import { invoke } from "./invoke";

/** Forces a state save; resolves with the JSON file path. */
export function saveState(): Promise<string> {
  return invoke<string>("save_state", {});
}
