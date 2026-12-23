import {
  Eye,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { ROLES_LIST } from "../../../data/fieldTypeCatalog";
import { useFieldEngine } from "../../../hooks/useFieldEngine";
import { useUIContext } from "../../../hooks/useUIContext";
import { getRouteMeta } from "../../../routes/route.config";
import type { RoleName } from "../../../types/customFields.types";
import { SearchInput } from "../../common";
import { Breadcrumbs } from "./Breadcrumbs";

export function AppNavbar() {
  const { pathname } = useLocation();
  const routeMeta = getRouteMeta(pathname);
  const { sidebarCollapsed, toggleSidebar, setMobileMenuOpen, globalSearchQuery, setGlobalSearchQuery } =
    useUIContext();
  const { settings, setActivePreviewRole } = useFieldEngine();
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "f") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border-subtle bg-white px-4">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          className="rounded-md p-1.5 text-text-muted hover:bg-bg-subtle lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden rounded-md p-1.5 text-text-muted hover:bg-bg-subtle lg:inline-flex"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>

        <Breadcrumbs items={routeMeta.breadcrumbs} />
      </div>

      <div className="hidden w-full max-w-[290px] md:block">
        <SearchInput
          inputRef={searchRef}
          value={globalSearchQuery}
          onChange={setGlobalSearchQuery}
          placeholder={routeMeta.searchPlaceholder}
          shortcut="⌘ F"
          surface="subtle"
        />
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <div
          title="Simulate Field-Level Permissions & Sensitive Masking as any role"
          className="hidden items-center gap-1.5 rounded-md border border-border-default bg-bg-app px-2 py-1 sm:inline-flex"
        >
          <Eye className="h-3.5 w-3.5 text-text-muted" />
          <span className="text-[11px] font-medium text-text-muted">Role</span>
          <select
            aria-label="Preview role permissions"
            value={settings.activePreviewRole}
            onChange={(e) => setActivePreviewRole(e.target.value as RoleName)}
            className="bg-transparent text-[11.5px] font-semibold text-text-primary focus:outline-none"
          >
            {ROLES_LIST.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <Link
          to="/fields/create"
          className="inline-flex h-7 items-center gap-1.5 rounded-md bg-[#1a63eb] px-2.5 text-[12px] font-medium text-white transition-colors hover:bg-[#1552c8]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Create field</span>
        </Link>
      </div>
    </header>
  );
}
