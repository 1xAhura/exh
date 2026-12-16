/**
 * Public surface of the Tauri service layer.
 * UI code must import backend access from here only — never call
 * `invoke` directly from components.
 */

export * from "./types";
export { invokeCommand, isTauriEnvironment } from "./commands";
export type { TauriCommands, TauriCommandArgs } from "./commands";
export {
  AppError,
  BackendCommandError,
  TauriUnavailableError,
  toUserMessage,
  technicalDetail,
} from "./errors";
export * as personService from "./person.service";
export * as carService from "./car.service";
export * as contractService from "./contract.service";
export * as paymentService from "./payment.service";
