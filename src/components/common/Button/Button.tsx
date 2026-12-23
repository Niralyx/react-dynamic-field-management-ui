import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../../utils/helpers";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md";
  leftIcon?: ReactNode;
}

export function Button({
  variant = "outline",
  size = "md",
  leftIcon,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors disabled:opacity-50",
        size === "sm" ? "h-7 px-2.5 text-[12px]" : "h-8 px-3 text-[12.5px]",
        variant === "primary" &&
          "bg-[#1a63eb] text-white hover:bg-[#1552c8]",
        variant === "outline" &&
          "border border-border-default bg-white text-text-primary hover:bg-bg-subtle",
        variant === "ghost" &&
          "text-text-secondary hover:bg-bg-subtle hover:text-text-primary",
        variant === "danger" &&
          "bg-rose-600 text-white hover:bg-rose-700",
        className,
      )}
      {...props}
    >
      {leftIcon}
      {children}
    </button>
  );
}
