import { useState, type ReactNode } from "react";
import { UIContext } from "./ui-context";

export function UIProvider({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState("");
  const [sidebarSearchQuery, setSidebarSearchQuery] = useState("");

  return (
    <UIContext.Provider
      value={{
        sidebarCollapsed,
        setSidebarCollapsed,
        toggleSidebar: () => setSidebarCollapsed((prev) => !prev),
        mobileMenuOpen,
        setMobileMenuOpen,
        globalSearchQuery,
        setGlobalSearchQuery,
        sidebarSearchQuery,
        setSidebarSearchQuery,
      }}
    >
      {children}
    </UIContext.Provider>
  );
}
