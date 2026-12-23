import { Eye } from "lucide-react";
import { Outlet } from "react-router-dom";
import { useFieldEngine } from "../../hooks/useFieldEngine";
import { ToastNotification } from "../common";
import { MobileNavigation } from "./MobileNavigation";
import { AppNavbar } from "./Navbar/AppNavbar";
import { AppSidebar } from "./Sidebar/AppSidebar";

export function AppLayout() {
  const { settings, setActivePreviewRole } = useFieldEngine();
  const isRolePreview = settings.activePreviewRole !== "Owner";

  return (
    <div className="flex h-screen w-full overflow-hidden bg-bg-app text-text-primary">
      <div className="hidden h-full shrink-0 lg:block">
        <AppSidebar />
      </div>

      <MobileNavigation />

      <div className="flex min-w-0 flex-1 p-1.5 sm:p-2 lg:pl-0">
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-md border border-border-default bg-white shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <AppNavbar />
          {isRolePreview ? (
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-[12px] text-amber-900">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Eye className="h-3.5 w-3.5" />
                <span>
                  Field Permission Preview: Rendering forms &amp; values as{" "}
                  <strong>{settings.activePreviewRole}</strong>
                </span>
              </span>
              <button
                type="button"
                onClick={() => setActivePreviewRole("Owner")}
                className="rounded border border-amber-300 bg-white px-2 py-0.5 text-[11.5px] font-medium text-amber-900 hover:bg-amber-100"
              >
                Reset to Owner
              </button>
            </div>
          ) : null}
          <main className="no-scrollbar flex-1 overflow-y-auto bg-white">
            <Outlet />
          </main>
        </div>
      </div>

      <ToastNotification />
    </div>
  );
}
