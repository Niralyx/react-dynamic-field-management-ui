import type { ReactNode } from "react";
import { cn } from "../../../utils/helpers";

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: ReactNode;
  tone?: "blue" | "success" | "warning" | "danger" | "neutral";
  onClick?: () => void;
}

const TONE_MAP = {
  blue: "bg-blue-50 text-[#1a63eb]",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-rose-50 text-rose-700",
  neutral: "bg-bg-subtle text-text-secondary",
};

export function StatCard({
  label,
  value,
  sublabel,
  icon,
  tone = "neutral",
  onClick,
}: StatCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-md border border-border-default bg-white p-4",
        onClick && "cursor-pointer transition-colors hover:border-border-strong",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[12px] font-medium text-text-muted">{label}</p>
          <p className="mt-1 text-[22px] font-semibold tracking-[-0.02em] text-text-primary">
            {value}
          </p>
        </div>
        {icon ? (
          <span
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-md",
              TONE_MAP[tone],
            )}
          >
            {icon}
          </span>
        ) : null}
      </div>
      {sublabel ? (
        <p className="mt-1.5 text-[11.5px] text-text-muted">{sublabel}</p>
      ) : null}
    </div>
  );
}
