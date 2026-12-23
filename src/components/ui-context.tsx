"use client";

import { createContext, useContext } from "react";

export type UiContextValue = {
  toast: (message: string) => void;
  openSettings: (section?: string) => void;
  openCustomizeSidebar: () => void;
  openNewRoom: () => void;
  openNewProject: (clientId?: string) => void;
  toggleMobileSidebar: () => void;
};

export const UiContext = createContext<UiContextValue | null>(null);

export function useUi(): UiContextValue {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error("useUi must be used inside the studio shell");
  return ctx;
}
