/**
 * Toast notifications. Kept dependency-free: a small store plus the <Toaster>
 * renderer in components/ui/toaster.tsx.
 */

import { create } from "zustand";

export type ToastKind = "success" | "error" | "info";

export interface Toast {
  id: number;
  kind: ToastKind;
  title: string;
  description?: string;
}

interface ToastState {
  toasts: Toast[];
  push: (kind: ToastKind, title: string, description?: string) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (kind, title, description) => {
    const id = nextId++;
    set((s) => ({ toasts: [...s.toasts, { id, kind, title, description }] }));
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export function toastSuccess(title: string, description?: string): void {
  useToastStore.getState().push("success", title, description);
}

export function toastError(title: string, description?: string): void {
  useToastStore.getState().push("error", title, description);
}

export function toastInfo(title: string, description?: string): void {
  useToastStore.getState().push("info", title, description);
}
