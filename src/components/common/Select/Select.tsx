import { ChevronDown } from "lucide-react";
import type { SelectHTMLAttributes } from "react";
import type { SelectOption } from "../../../types/common.types";
import { cn } from "../../../utils/helpers";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
}

export function Select({
  label,
  options,
  id,
  className,
  ...props
}: SelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label
          htmlFor={id}
          className="text-[12.5px] font-medium text-text-primary"
        >
          {label}
        </label>
      ) : null}
      <div className="relative">
        <select
          id={id}
          className={cn(
            "h-8 w-full appearance-none rounded-md border border-border-default bg-white pr-8 pl-3 text-[13px] text-text-primary focus:border-border-strong focus:outline-none disabled:bg-bg-app disabled:text-text-muted",
            className,
          )}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
      </div>
    </div>
  );
}
