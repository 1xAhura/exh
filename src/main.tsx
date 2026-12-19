import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/app";
import { installGlobalErrorLogging } from "@/lib/logger";
import "./styles/index.css";

// Window-level safety net: uncaught errors and unhandled rejections are
// logged (console + window.__exhLogs()) alongside command failures.
installGlobalErrorLogging();

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
