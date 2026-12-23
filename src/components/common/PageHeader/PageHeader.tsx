import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  backLink?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({
  title,
  description,
  backLink,
  actions,
}: PageHeaderProps) {
  return (
    <div className="border-b border-border-subtle bg-white px-6 py-4">
      {backLink ? <div className="mb-2">{backLink}</div> : null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold tracking-[-0.02em] text-text-primary">
            {title}
          </h1>
          {description ? (
            <p className="mt-0.5 text-[12.5px] text-text-muted">{description}</p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
    </div>
  );
}
