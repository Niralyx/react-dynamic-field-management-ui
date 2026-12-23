import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useUIContext } from "../../hooks/useUIContext";
import { AppSidebar } from "./Sidebar/AppSidebar";

export function MobileNavigation() {
  const { mobileMenuOpen, setMobileMenuOpen } = useUIContext();
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname, setMobileMenuOpen]);

  if (!mobileMenuOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex lg:hidden">
      <div
        className="fixed inset-0 bg-black/25"
        onClick={() => setMobileMenuOpen(false)}
      />
      <div className="relative z-10 h-full bg-bg-sidebar shadow-xl">
        <AppSidebar
          forceExpanded
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
      </div>
    </div>
  );
}
