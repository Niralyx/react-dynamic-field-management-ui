import { useState } from "react";
import {
  FIELD_CATEGORIES,
  FIELD_TYPE_CATALOG,
} from "../../../data/fieldTypeCatalog";
import type { FieldCategory, FieldType } from "../../../types/customFields.types";
import { cn } from "../../../utils/helpers";

interface FieldTypeSelectorProps {
  value: FieldType;
  onChange: (type: FieldType, category: FieldCategory) => void;
}

export function FieldTypeSelector({ value, onChange }: FieldTypeSelectorProps) {
  const currentCat =
    FIELD_TYPE_CATALOG.find((t) => t.type === value)?.category ?? "text";
  const [activeCat, setActiveCat] = useState<FieldCategory>(currentCat);

  const items = FIELD_TYPE_CATALOG.filter((t) => t.category === activeCat);

  return (
    <div className="space-y-3">
      <div className="no-scrollbar flex flex-wrap gap-1.5">
        {FIELD_CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            type="button"
            onClick={() => setActiveCat(cat.key)}
            className={cn(
              "rounded-md border px-2.5 py-1 text-[12px] font-medium transition-colors",
              activeCat === cat.key
                ? "border-[#1a63eb] bg-[#ebf3ff] text-[#1e40af]"
                : "border-border-default bg-white text-text-secondary hover:bg-bg-subtle",
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const selected = item.type === value;
          return (
            <button
              key={item.type}
              type="button"
              onClick={() => onChange(item.type, item.category)}
              className={cn(
                "rounded-md border p-3 text-left transition-colors",
                selected
                  ? "border-[#1a63eb] bg-[#ebf3ff]/60 ring-1 ring-[#1a63eb]/20"
                  : "border-border-default bg-white hover:border-border-strong",
              )}
            >
              <p className="text-[12.5px] font-semibold text-text-primary">
                {item.label}
              </p>
              <p className="mt-0.5 text-[11px] text-text-muted">
                {item.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
