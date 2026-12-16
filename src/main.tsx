import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Persian-first, RTL-first desktop application.
document.documentElement.lang = "fa";
document.documentElement.dir = "rtl";

// Fonts: Vazirmatn is provided by @fontsource-variable/vazirmatn (see fonts.css).
import "@fontsource-variable/vazirmatn";
import "./styles/globals.css";

import { App } from "@/app/App";
import {
  applyThemeToDocument,
  currentThemePreference,
  resolveTheme,
  systemPrefersDark,
} from "@/stores/theme.store";
import { clearCrumb, crumb, lastCrumb } from "@/lib/dev-breadcrumbs";

if (import.meta.env.DEV) {
  /* Crash diagnostics: the last breadcrumb persisted before a renderer death
     is logged on the next launch (localStorage survives the process). */
  const previous = lastCrumb();
  if (previous) {
    console.warn("[diagnostics] Last breadcrumb before this launch:", previous);
    clearCrumb();
  }
  window.addEventListener("error", (event) => {
    const message = String(event.message ?? "unknown error").slice(0, 120);
    crumb("ERR: " + message);
    document.title = "JSERR — " + message.slice(0, 60);
  });
  window.addEventListener("unhandledrejection", (event) => {
    const reason = String(event.reason?.message ?? event.reason ?? "unknown").slice(0, 120);
    crumb("REJ: " + reason);
    document.title = "PROMISE-REJ — " + reason.slice(0, 60);
  });
}

// Apply the persisted theme before the first paint to avoid a flash.
applyThemeToDocument(
  resolveTheme(currentThemePreference(), systemPrefersDark()),
);

const container = document.getElementById("root");
if (!container) {
  throw new Error("Root container #root was not found in index.html");
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
