import type { ReactNode } from "react";
import { cn } from "../../../utils/helpers";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
  onToggleSelectAll?: () => void;
  onRowClick?: (row: T) => void;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onRowClick,
}: DataTableProps<T>) {
  const selectable = Boolean(selectedIds && onToggleSelect);
  const allSelected =
    selectable &&
    data.length > 0 &&
    data.every((row) => selectedIds?.includes(rowKey(row)));

  return (
    <div className="overflow-x-auto rounded-md border border-border-default bg-white">
      <table className="w-full border-collapse text-left text-[13px]">
        <thead className="border-b border-border-subtle bg-bg-app/75 text-[11.5px] font-medium text-text-muted">
          <tr>
            {selectable ? (
              <th className="w-10 px-3 py-2.5 text-center">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={() => onToggleSelectAll?.()}
                  aria-label="Select all rows"
                  className="rounded accent-[#1a63eb]"
                />
              </th>
            ) : null}
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  "px-4 py-2.5 font-medium",
                  col.align === "right" && "text-right",
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle">
          {data.map((row) => {
            const id = rowKey(row);
            const checked = selectedIds?.includes(id) ?? false;
            return (
              <tr
                key={id}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  "transition-colors hover:bg-bg-app/55",
                  onRowClick && "cursor-pointer",
                  checked && "bg-[#ebf3ff]/40",
                )}
              >
                {selectable ? (
                  <td
                    className="px-3 py-2.5 text-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleSelect?.(id)}
                      aria-label="Select row"
                      className="rounded accent-[#1a63eb]"
                    />
                  </td>
                ) : null}
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      "px-4 py-2.5 align-middle",
                      col.align === "right" && "text-right",
                    )}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
