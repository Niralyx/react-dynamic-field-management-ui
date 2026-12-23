export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: string;
  badgeKey?: string;
}

export interface NavigationGroup {
  id: string;
  label: string;
  collapsible: boolean;
  defaultExpanded: boolean;
  items: NavigationItem[];
}

export interface NavigationConfig {
  workspace: {
    name: string;
    roleLabel: string;
    plan: string;
  };
  groups: NavigationGroup[];
}
