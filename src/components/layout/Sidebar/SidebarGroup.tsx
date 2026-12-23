import { useFieldEngine } from "../../../hooks/useFieldEngine";
import type { NavigationGroup } from "../../../types/navigation.types";
import { SidebarItem } from "./SidebarItem";

interface SidebarGroupProps {
  group: NavigationGroup;
  collapsed: boolean;
  searchQuery: string;
}

export function SidebarGroup({
  group,
  collapsed,
  searchQuery,
}: SidebarGroupProps) {
  const { fields, forms, rules } = useFieldEngine();
  const q = searchQuery.trim().toLowerCase();

  const items = q
    ? group.items.filter((i) => i.label.toLowerCase().includes(q))
    : group.items;

  if (items.length === 0) return null;

  const badgeLookup: Record<string, number> = {
    fields: fields.filter((f) => f.status !== "deleted").length,
    forms: forms.length,
    rules: rules.filter((r) => r.enabled).length,
  };

  return (
    <div className="space-y-1">
      {!collapsed ? (
        <div className="px-2 pt-2 pb-1 text-[10.5px] font-semibold tracking-[0.06em] text-text-muted">
          {group.label}
        </div>
      ) : null}
      <div className="space-y-1">
        {items.map((item) => (
          <SidebarItem
            key={item.id}
            item={item}
            collapsed={collapsed}
            badgeCount={badgeLookup[item.id]}
          />
        ))}
      </div>
    </div>
  );
}
