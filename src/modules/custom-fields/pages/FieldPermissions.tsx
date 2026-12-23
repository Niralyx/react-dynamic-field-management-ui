import { Check, Eye, Lock, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Button, Input, PageHeader, SearchInput } from "../../../components/common";
import { ROLES_LIST } from "../../../data/fieldTypeCatalog";
import { resolveFieldPermission } from "../../../engine/permissionEngine";
import { useFieldEngine } from "../../../hooks/useFieldEngine";
import type {
  FieldPermissionPolicy,
  FieldRolePermission,
  RoleName,
} from "../../../types/customFields.types";
import { cn } from "../../../utils/helpers";

const PERM_COLUMNS: Array<{
  key: keyof Omit<FieldRolePermission, "role">;
  label: string;
}> = [
  { key: "canRead", label: "Read" },
  { key: "canWrite", label: "Write" },
  { key: "canCreate", label: "Create" },
  { key: "canUpdate", label: "Update" },
  { key: "canDelete", label: "Delete" },
  { key: "maskSensitive", label: "Mask" },
  { key: "allowExport", label: "Export" },
  { key: "allowSearch", label: "Search" },
];

export function FieldPermissions() {
  const {
    fields,
    permissions,
    upsertFieldPermission,
    setActivePreviewRole,
    settings,
    pushToast,
  } = useFieldEngine();

  const activeFields = fields.filter((f) => f.status !== "deleted");
  const [selectedFieldId, setSelectedFieldId] = useState(
    activeFields.find((f) => f.key === "base_salary")?.id ??
      activeFields[0]?.id ??
      "",
  );
  const [search, setSearch] = useState("");
  const [deptInput, setDeptInput] = useState("");
  const [teamInput, setTeamInput] = useState("");

  const field =
    activeFields.find((f) => f.id === selectedFieldId) ?? activeFields[0];
  if (!field) return null;

  const existingPolicy: FieldPermissionPolicy = permissions.find(
    (p) => p.fieldId === field.id,
  ) ?? {
    fieldId: field.id,
    allowedDepartments: ["Engineering", "Human Resources", "Finance"],
    allowedTeams: ["All Teams"],
    restrictedUsers: [],
    roleRules: ROLES_LIST.map((r) => resolveFieldPermission(permissions, field.id, r)),
  };

  const filteredFields = activeFields.filter(
    (f) =>
      !search.trim() ||
      f.label.toLowerCase().includes(search.toLowerCase()) ||
      f.key.toLowerCase().includes(search.toLowerCase()),
  );

  const toggleCell = (
    role: RoleName,
    permKey: keyof Omit<FieldRolePermission, "role">,
  ) => {
    const nextRules = ROLES_LIST.map((r) => {
      const current =
        existingPolicy.roleRules.find((x) => x.role === r) ??
        resolveFieldPermission(permissions, field.id, r);
      if (r !== role) return current;
      return { ...current, [permKey]: !current[permKey] };
    });

    upsertFieldPermission({
      ...existingPolicy,
      roleRules: nextRules,
    });
    pushToast({
      title: "Permission updated",
      description: `${field.label} · ${role} (${permKey})`,
      variant: "info",
    });
  };

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Field Permissions & Access Control"
        description="Configure field-level CRUD, sensitive masking, export/search restrictions, and department/team visibility."
        actions={
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-text-muted">Quick test as:</span>
            {(["Owner", "HR Admin", "Manager", "Employee"] as RoleName[]).map(
              (r) => (
                <Button
                  key={r}
                  size="sm"
                  variant={settings.activePreviewRole === r ? "primary" : "outline"}
                  leftIcon={<Eye className="h-3 w-3" />}
                  onClick={() => setActivePreviewRole(r)}
                >
                  {r}
                </Button>
              ),
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-5 p-6 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-3 rounded-md border border-border-default bg-bg-app/50 p-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Filter fields..."
          />
          <div className="max-h-[520px] space-y-1 overflow-y-auto pr-0.5">
            {filteredFields.map((f) => {
              const hasCustomPolicy = permissions.some((p) => p.fieldId === f.id);
              const active = f.id === field.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFieldId(f.id)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-md border px-2.5 py-2 text-left text-[12.5px] transition-colors",
                    active
                      ? "border-[#1a63eb] bg-white font-medium text-text-primary shadow-sm"
                      : "border-transparent text-text-secondary hover:bg-white",
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate">{f.label}</p>
                    <p className="truncate font-mono text-[10.5px] text-text-muted">
                      {f.module.toUpperCase()} · {f.key}
                    </p>
                  </div>
                  {hasCustomPolicy ? (
                    <Lock className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </aside>

        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border-default bg-white px-4 py-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#1a63eb]" />
              <div>
                <h2 className="text-[14px] font-semibold text-text-primary">
                  {field.label}
                </h2>
                <p className="font-mono text-[11px] text-text-muted">
                  {field.key} · {field.module.toUpperCase()}
                </p>
              </div>
            </div>
            <span className="text-[11.5px] text-text-muted">
              Owner always retains full unmasked access
            </span>
          </div>

          <div className="overflow-x-auto rounded-md border border-border-default bg-white">
            <table className="w-full border-collapse text-left text-[12.5px]">
              <thead className="border-b border-border-subtle bg-bg-app/75 text-[11px] font-medium text-text-muted">
                <tr>
                  <th className="px-4 py-2.5">Role</th>
                  {PERM_COLUMNS.map((col) => (
                    <th key={col.key} className="px-3 py-2.5 text-center">
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {ROLES_LIST.map((role) => {
                  const rule =
                    existingPolicy.roleRules.find((x) => x.role === role) ??
                    resolveFieldPermission(permissions, field.id, role);
                  const isOwner = role === "Owner";

                  return (
                    <tr key={role} className="hover:bg-bg-app/40">
                      <td className="px-4 py-2.5 font-medium text-text-primary">
                        {role}
                      </td>
                      {PERM_COLUMNS.map((col) => {
                        const checked = rule[col.key];
                        return (
                          <td key={col.key} className="px-3 py-2.5 text-center">
                            <button
                              type="button"
                              disabled={isOwner}
                              onClick={() => toggleCell(role, col.key)}
                              aria-label={`${role} ${col.label}`}
                              className={cn(
                                "inline-flex h-6 w-6 items-center justify-center rounded border transition-colors",
                                checked
                                  ? col.key === "maskSensitive"
                                    ? "border-amber-500 bg-amber-500 text-white"
                                    : "border-[#1a63eb] bg-[#1a63eb] text-white"
                                  : "border-border-strong bg-white text-transparent hover:bg-bg-subtle",
                                isOwner && "opacity-65",
                              )}
                            >
                              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-3 rounded-md border border-border-default bg-white p-4">
              <p className="text-[13px] font-semibold text-text-primary">
                Department-Based Visibility
              </p>
              <div className="flex flex-wrap gap-1.5">
                {existingPolicy.allowedDepartments.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() =>
                      upsertFieldPermission({
                        ...existingPolicy,
                        allowedDepartments:
                          existingPolicy.allowedDepartments.filter(
                            (x) => x !== d,
                          ),
                      })
                    }
                    className="rounded border border-border-default bg-bg-app px-2 py-0.5 text-[11.5px] text-text-primary hover:bg-rose-50"
                  >
                    {d} ×
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={deptInput}
                  onChange={(e) => setDeptInput(e.target.value)}
                  placeholder="Add department..."
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (!deptInput.trim()) return;
                    upsertFieldPermission({
                      ...existingPolicy,
                      allowedDepartments: Array.from(
                        new Set([
                          ...existingPolicy.allowedDepartments,
                          deptInput.trim(),
                        ]),
                      ),
                    });
                    setDeptInput("");
                  }}
                >
                  Add
                </Button>
              </div>
            </div>

            <div className="space-y-3 rounded-md border border-border-default bg-white p-4">
              <p className="text-[13px] font-semibold text-text-primary">
                Team-Based Visibility
              </p>
              <div className="flex flex-wrap gap-1.5">
                {existingPolicy.allowedTeams.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() =>
                      upsertFieldPermission({
                        ...existingPolicy,
                        allowedTeams: existingPolicy.allowedTeams.filter(
                          (x) => x !== t,
                        ),
                      })
                    }
                    className="rounded border border-border-default bg-bg-app px-2 py-0.5 text-[11.5px] text-text-primary hover:bg-rose-50"
                  >
                    {t} ×
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={teamInput}
                  onChange={(e) => setTeamInput(e.target.value)}
                  placeholder="Add team..."
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (!teamInput.trim()) return;
                    upsertFieldPermission({
                      ...existingPolicy,
                      allowedTeams: Array.from(
                        new Set([...existingPolicy.allowedTeams, teamInput.trim()]),
                      ),
                    });
                    setTeamInput("");
                  }}
                >
                  Add
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
