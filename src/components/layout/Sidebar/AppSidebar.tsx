import { ChevronsUpDown, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useFieldEngine } from "../../../hooks/useFieldEngine";
import { useUIContext } from "../../../hooks/useUIContext";
import { cn } from "../../../utils/helpers";
import { SearchInput } from "../../common";
import { SidebarFooter } from "./SidebarFooter";
import { SidebarGroup } from "./SidebarGroup";
import { NAVIGATION_CONFIG } from "./sidebar.config";

interface AppSidebarProps {
  forceExpanded?: boolean;
  onCloseMobile?: () => void;
}

export function AppSidebar({
  forceExpanded = false,
  onCloseMobile,
}: AppSidebarProps) {
  const {
    sidebarCollapsed,
    setSidebarCollapsed,
    sidebarSearchQuery,
    setSidebarSearchQuery,
  } = useUIContext();
  const { settings } = useFieldEngine();
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const collapsed = forceExpanded ? false : sidebarCollapsed;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (collapsed) {
          setSidebarCollapsed(false);
          window.setTimeout(() => searchRef.current?.focus(), 60);
        } else {
          searchRef.current?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [collapsed, setSidebarCollapsed]);

  return (
    <aside
      aria-label="Custom Fields navigation"
      className={cn(
        "flex h-full flex-col overflow-hidden bg-bg-sidebar py-1.5 transition-[width] duration-200 ease-in-out select-none sm:py-2",
        collapsed ? "w-[58px]" : "w-[228px]",
      )}
    >
      <div
        className={cn(
          "relative flex h-11 shrink-0 items-center px-2.5",
          collapsed ? "justify-center" : "justify-between",
        )}
      >
        <button
          type="button"
          onClick={() => {
            if (collapsed) {
              setSidebarCollapsed(false);
              return;
            }
            setWorkspaceOpen((p) => !p);
          }}
          className={cn(
            "flex min-w-0 items-center gap-2 rounded-md py-1 text-left hover:bg-bg-active/60",
            collapsed ? "justify-center px-1.5" : "w-full justify-between px-1.5",
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#1a63eb] text-[10.5px] font-bold text-white"
            >
              O
            </span>
            {!collapsed ? (
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-semibold text-text-primary">
                  {settings.organizationName}
                </span>
                <span className="block text-[10.5px] leading-tight text-text-muted">
                  {NAVIGATION_CONFIG.workspace.roleLabel}
                </span>
              </span>
            ) : null}
          </span>
          {!collapsed ? (
            <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-text-placeholder" />
          ) : null}
        </button>

        {onCloseMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="ml-1 rounded-md p-1 text-text-muted hover:bg-bg-active/60"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}

        {workspaceOpen && !collapsed ? (
          <div className="absolute top-12 left-3 z-30 w-52 rounded-md border border-border-default bg-white p-1.5 shadow-md">
            <div className="px-2.5 py-1 text-[11px] font-medium text-text-muted">
              Platform Engine
            </div>
            <button
              type="button"
              onClick={() => setWorkspaceOpen(false)}
              className="flex w-full items-center justify-between rounded-md bg-bg-subtle px-2.5 py-1.5 text-[12.5px] font-medium text-text-primary"
            >
              <span>{settings.organizationName}</span>
              <span className="text-[10.5px] text-text-muted">
                {settings.organizationId}
              </span>
            </button>
            <Link
              to="/settings"
              onClick={() => setWorkspaceOpen(false)}
              className="mt-1 block rounded-md px-2.5 py-1.5 text-[12.5px] text-text-secondary hover:bg-bg-subtle hover:text-text-primary"
            >
              Engine settings
            </Link>
          </div>
        ) : null}
      </div>

      {!collapsed ? (
        <div className="px-2.5 pb-2">
          <SearchInput
            inputRef={searchRef}
            value={sidebarSearchQuery}
            onChange={setSidebarSearchQuery}
            placeholder="Search menu"
            shortcut="⌘ K"
            className="h-7"
          />
        </div>
      ) : (
        <div className="flex justify-center px-2 pb-2">
          <button
            type="button"
            onClick={() => {
              setSidebarCollapsed(false);
              window.setTimeout(() => searchRef.current?.focus(), 60);
            }}
            aria-label="Search navigation"
            className="flex h-8 w-9 items-center justify-center rounded-md border border-border-default bg-white text-text-muted hover:text-text-primary"
          >
            <Search className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="relative min-h-0 flex-1">
        <nav className="no-scrollbar h-full overflow-y-auto px-2 py-0.5 pb-4">
          {NAVIGATION_CONFIG.groups.map((group) => (
            <SidebarGroup
              key={group.id}
              group={group}
              collapsed={collapsed}
              searchQuery={sidebarSearchQuery}
            />
          ))}
        </nav>
      </div>

      <SidebarFooter collapsed={collapsed} />
    </aside>
  );
}
