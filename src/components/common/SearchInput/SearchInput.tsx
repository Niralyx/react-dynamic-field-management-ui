import { Search } from "lucide-react";
import type { RefObject } from "react";
import { cn } from "../../../utils/helpers";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  shortcut?: string;
  surface?: "white" | "subtle";
  className?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  shortcut,
  surface = "white",
  className,
  inputRef,
}: SearchInputProps) {
  return (
    <div
      className={cn(
        "relative flex h-8 items-center rounded-md border border-border-default px-2.5 transition-colors focus-within:border-border-strong",
        surface === "subtle" ? "bg-bg-app" : "bg-white",
        className,
      )}
    >
      <Search className="mr-2 h-3.5 w-3.5 shrink-0 text-text-muted" />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full min-w-0 bg-transparent text-[12.5px] text-text-primary placeholder:text-text-placeholder focus:outline-none"
      />
      {shortcut && !value ? (
        <span className="ml-1.5 shrink-0 rounded border border-border-default bg-white px-1 py-0.5 text-[10px] font-medium text-text-muted">
          {shortcut}
        </span>
      ) : null}
    </div>
  );
}
