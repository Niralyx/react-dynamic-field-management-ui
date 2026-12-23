import type { TabItem } from "../../../types/common.types";
import { cn } from "../../../utils/helpers";

interface TabsProps<T extends string> {
  items: TabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
}

export function Tabs<T extends string>({
  items,
  activeId,
  onChange,
}: TabsProps<T>) {
  return (
    <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-md border border-border-default bg-bg-app p-1">
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded px-2.5 py-1 text-[12px] font-medium transition-colors",
              active
                ? "bg-white text-text-primary shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                : "text-text-secondary hover:text-text-primary",
            )}
          >
            <span>{item.label}</span>
            {item.count !== undefined ? (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px]",
                  active
                    ? "bg-bg-subtle text-text-primary"
                    : "bg-white/70 text-text-muted",
                )}
              >
                {item.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
