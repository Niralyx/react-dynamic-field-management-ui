import {
  Database,
  FileSpreadsheet,
  FolderKanban,
  GitBranch,
  History,
  LayoutDashboard,
  LayoutGrid,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import type { NavigationItem } from "../../../types/navigation.types";
import { cn } from "../../../utils/helpers";

const ICON_MAP: Record<string, LucideIcon> = {
  LayoutDashboard,
  SlidersHorizontal,
  FolderKanban,
  LayoutGrid,
  FileSpreadsheet,
  GitBranch,
  ShieldCheck,
  Database,
  History,
  Settings,
};

interface SidebarItemProps {
  item: NavigationItem;
  collapsed: boolean;
  badgeCount?: number;
}

export function SidebarItem({ item, collapsed, badgeCount }: SidebarItemProps) {
  const Icon = ICON_MAP[item.icon] ?? SlidersHorizontal;

  return (
    <NavLink
      to={item.path}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          "group flex h-8 items-center justify-between rounded-md px-2 text-[13px] font-medium transition-colors",
          isActive
            ? "bg-white text-text-primary shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-border-default"
            : "text-text-secondary hover:bg-bg-active/70 hover:text-text-primary",
          collapsed && "justify-center px-0",
        )
      }
    >
      <span className="flex min-w-0 items-center gap-2">
        <Icon className="h-[15px] w-[15px] shrink-0" />
        {!collapsed ? <span className="truncate">{item.label}</span> : null}
      </span>

      {!collapsed && badgeCount !== undefined && badgeCount > 0 ? (
        <span className="rounded-full bg-bg-subtle px-1.5 py-0.5 text-[10.5px] font-medium text-text-muted">
          {badgeCount}
        </span>
      ) : null}
    </NavLink>
  );
}
