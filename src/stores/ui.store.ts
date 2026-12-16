/**
 * UI store — narrowly scoped interface state (sidebar collapse), persisted.
 * Server data never lives here; it belongs to TanStack Query.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UiState {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
    }),
    { name: "dealership.ui.v1" },
  ),
);
