import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-border-default bg-bg-app/50 px-6 py-10 text-center">
      {icon ? (
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-border-default bg-white text-text-muted">
          {icon}
        </div>
      ) : null}
      <h3 className="text-[14px] font-semibold text-text-primary">{title}</h3>
      {description ? (
        <p className="mt-1 max-w-md text-[12.5px] text-text-muted">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
