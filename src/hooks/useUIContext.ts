import { useContext } from "react";
import { UIContext } from "../contexts/ui-context";

export function useUIContext() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUIContext must be used inside UIProvider");
  return ctx;
}
