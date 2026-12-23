import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items }: { items: string[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12.5px]">
      {items.map((item, idx) => {
        const last = idx === items.length - 1;
        return (
          <span key={item} className="flex items-center gap-1.5">
            {idx > 0 ? (
              <ChevronRight className="h-3.5 w-3.5 text-text-placeholder" />
            ) : null}
            <span
              className={
                last
                  ? "font-medium text-text-primary"
                  : "text-text-muted"
              }
            >
              {item}
            </span>
          </span>
        );
      })}
    </nav>
  );
}
