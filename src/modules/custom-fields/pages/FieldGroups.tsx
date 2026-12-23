import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  FolderKanban,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import {
  Button,
  Input,
  Modal,
  PageHeader,
  Select,
} from "../../../components/common";
import { MODULES_REGISTRY, ROLES_LIST, getModuleMeta } from "../../../data/fieldTypeCatalog";
import { useFieldEngine } from "../../../hooks/useFieldEngine";
import type {
  FieldGroupDefinition,
  ModuleKey,
  RoleName,
} from "../../../types/customFields.types";

export function FieldGroups() {
  const {
    groups,
    fields,
    createGroup,
    updateGroup,
    deleteGroup,
    moveGroupOrder,
    updateField,
  } = useFieldEngine();

  const [moduleFilter, setModuleFilter] = useState<"all" | ModuleKey>("all");
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<FieldGroupDefinition | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [modKey, setModKey] = useState<ModuleKey>("hrm");
  const [collapsible, setCollapsible] = useState(true);
  const [visible, setVisible] = useState(true);
  const [allowedRoles, setAllowedRoles] = useState<RoleName[]>(ROLES_LIST);
  const [conditionSummary, setConditionSummary] = useState("");

  const openCreate = () => {
    setEditingGroup(null);
    setName("");
    setDescription("");
    setModKey("hrm");
    setCollapsible(true);
    setVisible(true);
    setAllowedRoles(ROLES_LIST);
    setConditionSummary("");
    setModalOpen(true);
  };

  const openEdit = (g: FieldGroupDefinition) => {
    setEditingGroup(g);
    setName(g.name);
    setDescription(g.description);
    setModKey(g.module);
    setCollapsible(g.collapsible);
    setVisible(g.visible);
    setAllowedRoles(g.allowedRoles);
    setConditionSummary(g.conditionSummary ?? "");
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!name.trim()) return;
    if (editingGroup) {
      updateGroup(editingGroup.id, {
        name: name.trim(),
        description: description.trim(),
        module: modKey,
        collapsible,
        visible,
        allowedRoles,
        conditionSummary: conditionSummary.trim() || undefined,
      });
    } else {
      createGroup({
        module: modKey,
        name: name.trim(),
        description: description.trim(),
        icon: "FolderKanban",
        sortOrder: groups.filter((g) => g.module === modKey).length + 1,
        collapsible,
        collapsedByDefault: false,
        visible,
        allowedRoles,
        conditionSummary: conditionSummary.trim() || undefined,
      });
    }
    setModalOpen(false);
  };

  const visibleGroups = [...groups]
    .filter((g) => moduleFilter === "all" || g.module === moduleFilter)
    .sort((a, b) => a.module.localeCompare(b.module) || a.sortOrder - b.sortOrder);

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Field Groups"
        description="Organize large module forms into logical, collapsible sections with role visibility and display order."
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={openCreate}
          >
            Create group
          </Button>
        }
      />

      <div className="space-y-4 p-6">
        <div className="flex items-center justify-between gap-3">
          <Select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value as "all" | ModuleKey)}
            options={[
              { label: "All modules", value: "all" },
              ...MODULES_REGISTRY.map((m) => ({ label: m.label, value: m.key })),
            ]}
            className="w-48"
          />
          <span className="text-[12px] text-text-muted">
            {visibleGroups.length} group(s) configured
          </span>
        </div>

        <div className="space-y-3">
          {visibleGroups.map((grp) => {
            const mod = getModuleMeta(grp.module);
            const grpFields = fields
              .filter((f) => f.groupId === grp.id && f.status !== "deleted")
              .sort((a, b) => a.sortOrder - b.sortOrder);
            const isCollapsed = collapsedIds[grp.id] ?? false;

            return (
              <div
                key={grp.id}
                className="rounded-md border border-border-default bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedIds((p) => ({ ...p, [grp.id]: !isCollapsed }))
                    }
                    className="flex min-w-0 items-center gap-2.5 text-left"
                  >
                    {isCollapsed ? (
                      <ChevronRight className="h-4 w-4 text-text-muted" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-text-muted" />
                    )}
                    <FolderKanban className="h-4 w-4 text-[#1a63eb]" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[13.5px] font-semibold text-text-primary">
                          {grp.name}
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10.5px] font-medium ${mod.badgeTone}`}
                        >
                          {mod.label}
                        </span>
                        <span className="rounded bg-bg-subtle px-1.5 py-0.5 text-[10.5px] text-text-muted">
                          Order #{grp.sortOrder}
                        </span>
                        {!grp.visible ? (
                          <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10.5px] font-medium text-amber-800">
                            Hidden
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[12px] text-text-muted">
                        {grp.description}
                        {grp.conditionSummary ? ` · ${grp.conditionSummary}` : ""}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title="Move group up"
                      onClick={() => moveGroupOrder(grp.id, "up")}
                      className="rounded p-1.5 text-text-muted hover:bg-bg-subtle hover:text-text-primary"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Move group down"
                      onClick={() => moveGroupOrder(grp.id, "down")}
                      className="rounded p-1.5 text-text-muted hover:bg-bg-subtle hover:text-text-primary"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Edit group"
                      onClick={() => openEdit(grp)}
                      className="rounded p-1.5 text-text-muted hover:bg-bg-subtle hover:text-text-primary"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Delete group"
                      onClick={() => deleteGroup(grp.id)}
                      className="rounded p-1.5 text-text-muted hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {!isCollapsed ? (
                  <div className="border-t border-border-subtle bg-bg-app/40 px-4 py-3">
                    {grpFields.length === 0 ? (
                      <p className="text-[12px] text-text-muted">
                        No fields assigned to this group yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-border-subtle rounded-md border border-border-subtle bg-white">
                        {grpFields.map((fld, idx) => (
                          <div
                            key={fld.id}
                            className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[12.5px]"
                          >
                            <div>
                              <span className="font-medium text-text-primary">
                                {fld.label}
                              </span>
                              <span className="ml-2 font-mono text-[11px] text-text-muted">
                                {fld.key}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => {
                                  const prev = grpFields[idx - 1];
                                  updateField(fld.id, { sortOrder: prev.sortOrder });
                                  updateField(prev.id, { sortOrder: fld.sortOrder });
                                }}
                                className="rounded border border-border-default px-1.5 py-0.5 text-[11px] disabled:opacity-40"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                disabled={idx === grpFields.length - 1}
                                onClick={() => {
                                  const next = grpFields[idx + 1];
                                  updateField(fld.id, { sortOrder: next.sortOrder });
                                  updateField(next.id, { sortOrder: fld.sortOrder });
                                }}
                                className="rounded border border-border-default px-1.5 py-0.5 text-[11px] disabled:opacity-40"
                              >
                                ↓
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingGroup ? "Edit Field Group" : "Create Field Group"}
        subtitle="Configure group visibility, collapsibility, and authorized roles."
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave}>
              {editingGroup ? "Save group" : "Create group"}
            </Button>
          </>
        }
      >
        <div className="space-y-3.5">
          <Input
            label="Group Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Emergency & Medical Info"
          />
          <Select
            label="Module"
            value={modKey}
            onChange={(e) => setModKey(e.target.value as ModuleKey)}
            options={MODULES_REGISTRY.map((m) => ({
              label: m.label,
              value: m.key,
            }))}
          />
          <Input
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Input
            label="Conditional Visibility Note (optional)"
            value={conditionSummary}
            onChange={(e) => setConditionSummary(e.target.value)}
            placeholder="e.g. Shown only to HR Admin & Owner"
          />

          <div>
            <p className="mb-1.5 text-[12px] font-medium text-text-primary">
              Allowed Roles
            </p>
            <div className="flex flex-wrap gap-1.5">
              {ROLES_LIST.map((role) => {
                const active = allowedRoles.includes(role);
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() =>
                      setAllowedRoles((prev) =>
                        active ? prev.filter((r) => r !== role) : [...prev, role],
                      )
                    }
                    className={`rounded border px-2 py-0.5 text-[11.5px] font-medium ${
                      active
                        ? "border-[#1a63eb] bg-[#ebf3ff] text-[#1e40af]"
                        : "border-border-default bg-white text-text-muted"
                    }`}
                  >
                    {role}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-[12.5px]">
              <input
                type="checkbox"
                checked={collapsible}
                onChange={(e) => setCollapsible(e.target.checked)}
                className="rounded accent-[#1a63eb]"
              />
              <span>Collapsible section</span>
            </label>
            <label className="inline-flex items-center gap-2 text-[12.5px]">
              <input
                type="checkbox"
                checked={visible}
                onChange={(e) => setVisible(e.target.checked)}
                className="rounded accent-[#1a63eb]"
              />
              <span>Visible by default</span>
            </label>
          </div>
        </div>
      </Modal>
    </div>
  );
}
