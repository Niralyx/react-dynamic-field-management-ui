import { createContext } from "react";

export interface UIContextValue {
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (value: boolean) => void;
  toggleSidebar: () => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (value: boolean) => void;
  globalSearchQuery: string;
  setGlobalSearchQuery: (value: string) => void;
  sidebarSearchQuery: string;
  setSidebarSearchQuery: (value: string) => void;
}

export const UIContext = createContext<UIContextValue | undefined>(undefined);
