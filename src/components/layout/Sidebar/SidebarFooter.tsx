import { Layers } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "../../../utils/helpers";

export function SidebarFooter({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="shrink-0 border-t border-border-subtle px-2.5 pt-2.5">
      <Link
        to="/values"
        title={collapsed ? "Admin · Custom Fields Engine" : undefined}
        className={cn(
          "flex items-center gap-2.5 rounded-md px-1.5 py-1.5 transition-colors hover:bg-bg-active/60",
          collapsed && "justify-center",
        )}
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[11px] font-semibold text-white">
          JM
        </span>
        {!collapsed ? (
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-medium text-text-primary">
              Jane Moore
            </p>
            <p className="flex items-center gap-1 truncate text-[11px] text-text-muted">
              <Layers className="h-3 w-3" />
              <span>Schema Admin</span>
            </p>
          </div>
        ) : null}
      </Link>
    </div>
  );
}
