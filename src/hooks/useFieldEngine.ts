import { useContext } from "react";
import { FieldEngineContext } from "../contexts/field-engine-context";

export function useFieldEngine() {
  const ctx = useContext(FieldEngineContext);
  if (!ctx) {
    throw new Error("useFieldEngine must be used inside FieldEngineProvider");
  }
  return ctx;
}
