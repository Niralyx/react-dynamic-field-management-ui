import {
  Archive,
  Copy,
  Download,
  Pencil,
  Plus,
  Power,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  Trash2,
  Upload,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Button,
  ConfirmationDialog,
  EmptyState,
  Modal,
  PageHeader,
  SearchInput,
  Select,
  StatusBadge,
} from "../../../components/common";
import { DataTable, type DataTableColumn } from "../../../components/ui/DataTable/DataTable";
import { Tabs } from "../../../components/ui/Tabs/Tabs";
import {
  FIELD_CATEGORIES,
  MODULES_REGISTRY,
  getFieldTypeMeta,
  getModuleMeta,
} from "../../../data/fieldTypeCatalog";
import { useFieldEngine } from "../../../hooks/useFieldEngine";
import { useUIContext } from "../../../hooks/useUIContext";
import type {
  CustomFieldDefinition,
  FieldCategory,
  FieldStatus,
  ModuleKey,
} from "../../../types/customFields.types";
import { downloadJson } from "../../../utils/helpers";

export function FieldsList() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { globalSearchQuery } = useUIContext();
  const {
    fields,
    groups,
    forms,
    records,
    setFieldStatus,
    bulkSetFieldStatus,
    duplicateField,
    cloneFieldToModule,
    softDeleteField,
    bulkSoftDeleteFields,
    restoreField,
    permanentlyDeleteField,
    importFieldsJson,
    pushToast,
  } = useFieldEngine();

  const [statusTab, setStatusTab] = useState<"all" | FieldStatus>(() => {
    const p = searchParams.get("status");
    if (p === "active" || p === "inactive" || p === "archived" || p === "deleted") {
      return p;
    }
    return "all";
  });
  const [moduleFilter, setModuleFilter] = useState<"all" | ModuleKey>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | FieldCategory>("all");
  const [groupFilter, setGroupFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"sortOrder" | "label" | "updated">("sortOrder");
  const [localSearch, setLocalSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [deleteTarget, setDeleteTarget] = useState<CustomFieldDefinition | null>(null);
  const [permDeleteTarget, setPermDeleteTarget] =
    useState<CustomFieldDefinition | null>(null);
  const [cloneTarget, setCloneTarget] = useState<CustomFieldDefinition | null>(null);
  const [cloneModule, setCloneModule] = useState<ModuleKey>("crm");
  const [importOpen, setImportOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState("");

  const q = (localSearch || globalSearchQuery).trim().toLowerCase();

  const filteredFields = useMemo(() => {
    const list = fields.filter((f) => {
      if (statusTab === "all" && f.status === "deleted") return false;
      if (statusTab !== "all" && f.status !== statusTab) return false;
      if (moduleFilter !== "all" && f.module !== moduleFilter) return false;
      if (categoryFilter !== "all" && f.category !== categoryFilter) return false;
      if (groupFilter !== "all" && f.groupId !== groupFilter) return false;
      if (!q) return true;
      return (
        f.label.toLowerCase().includes(q) ||
        f.key.toLowerCase().includes(q) ||
        f.type.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "label") return a.label.localeCompare(b.label);
      if (sortBy === "updated") return b.updatedAt.localeCompare(a.updatedAt);
      return a.sortOrder - b.sortOrder;
    });
  }, [fields, statusTab, moduleFilter, categoryFilter, groupFilter, sortBy, q]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    if (filteredFields.every((f) => selectedIds.includes(f.id))) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredFields.map((f) => f.id));
    }
  };

  const countDependencies = (field: CustomFieldDefinition) => {
    const formCount = forms.filter((fm) =>
      fm.assignments.some((a) => a.fieldId === field.id),
    ).length;
    const valueCount = records.filter(
      (r) => r.values[field.key] !== undefined && r.values[field.key] !== "",
    ).length;
    return { formCount, valueCount };
  };

  const columns: DataTableColumn<CustomFieldDefinition>[] = [
    {
      key: "field",
      header: "Field Label & Key",
      render: (f) => (
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-text-primary">{f.label}</span>
            {f.required ? (
              <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-medium text-rose-700">
                Required
              </span>
            ) : null}
            {f.unique ? (
              <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700">
                Unique
              </span>
            ) : null}
          </div>
          <p className="font-mono text-[11px] text-text-muted">{f.key}</p>
        </div>
      ),
    },
    {
      key: "type",
      header: "Field Type",
      render: (f) => (
        <span className="text-[12.5px] text-text-secondary">
          {getFieldTypeMeta(f.type).label}
        </span>
      ),
    },
    {
      key: "module",
      header: "Module & Group",
      render: (f) => {
        const mod = getModuleMeta(f.module);
        const grp = groups.find((g) => g.id === f.groupId);
        return (
          <div>
            <span
              className={`inline-block rounded border px-1.5 py-0.5 text-[10.5px] font-medium ${mod.badgeTone}`}
            >
              {mod.label}
            </span>
            <p className="mt-0.5 text-[11px] text-text-muted">
              {grp?.name ?? "Unassigned"}
            </p>
          </div>
        );
      },
    },
    {
      key: "usage",
      header: "Usage",
      render: (f) => {
        const { formCount, valueCount } = countDependencies(f);
        return (
          <span className="text-[12px] text-text-secondary">
            {formCount} form(s) · {valueCount} value(s)
          </span>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (f) => <StatusBadge status={f.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (f) => (
        <div
          className="inline-flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          {f.status === "deleted" ? (
            <>
              <Button
                size="sm"
                variant="outline"
                leftIcon={<RotateCcw className="h-3 w-3" />}
                onClick={() => restoreField(f.id)}
              >
                Restore
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="text-rose-600 hover:bg-rose-50"
                onClick={() => setPermDeleteTarget(f)}
              >
                Purge
              </Button>
            </>
          ) : (
            <>
              <button
                type="button"
                title="Edit field"
                onClick={() => navigate(`/fields/${f.id}/edit`)}
                className="rounded-md p-1.5 text-text-muted hover:bg-bg-subtle hover:text-text-primary"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Duplicate field"
                onClick={() => duplicateField(f.id)}
                className="rounded-md p-1.5 text-text-muted hover:bg-bg-subtle hover:text-text-primary"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Clone to another module"
                onClick={() => setCloneTarget(f)}
                className="rounded-md p-1.5 text-text-muted hover:bg-bg-subtle hover:text-text-primary"
              >
                <Share2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title={f.status === "active" ? "Deactivate" : "Activate"}
                onClick={() =>
                  setFieldStatus(f.id, f.status === "active" ? "inactive" : "active")
                }
                className="rounded-md p-1.5 text-text-muted hover:bg-bg-subtle hover:text-text-primary"
              >
                <Power className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Archive field"
                onClick={() => setFieldStatus(f.id, "archived")}
                className="rounded-md p-1.5 text-text-muted hover:bg-bg-subtle hover:text-text-primary"
              >
                <Archive className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Soft delete field"
                onClick={() => setDeleteTarget(f)}
                className="rounded-md p-1.5 text-text-muted hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col">
      <PageHeader
        title="All Custom Fields"
        description="Create, configure, duplicate, clone across modules, archive, or restore custom field definitions."
        actions={
          <>
            <Button
              variant="outline"
              leftIcon={<Upload className="h-3.5 w-3.5" />}
              onClick={() => setImportOpen(true)}
            >
              Import JSON
            </Button>
            <Button
              variant="outline"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={() => {
                downloadJson("orgalith-custom-fields.json", filteredFields);
                pushToast({
                  title: "Definitions exported",
                  description: `Downloaded ${filteredFields.length} field schema(s).`,
                  variant: "info",
                });
              }}
            >
              Export JSON
            </Button>
            <Button
              variant="primary"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => navigate("/fields/create")}
            >
              Create field
            </Button>
          </>
        }
      />

      <div className="space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs
            activeId={statusTab}
            onChange={(t) => {
              setStatusTab(t);
              setSelectedIds([]);
            }}
            items={[
              {
                id: "all",
                label: "All",
                count: fields.filter((f) => f.status !== "deleted").length,
              },
              {
                id: "active",
                label: "Active",
                count: fields.filter((f) => f.status === "active").length,
              },
              {
                id: "inactive",
                label: "Inactive",
                count: fields.filter((f) => f.status === "inactive").length,
              },
              {
                id: "archived",
                label: "Archived",
                count: fields.filter((f) => f.status === "archived").length,
              },
              {
                id: "deleted",
                label: "Recently Deleted",
                count: fields.filter((f) => f.status === "deleted").length,
              },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={localSearch}
              onChange={setLocalSearch}
              placeholder="Search name or key..."
              className="w-48"
            />
            <Select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value as "all" | ModuleKey)}
              options={[
                { label: "All modules", value: "all" },
                ...MODULES_REGISTRY.map((m) => ({ label: m.label, value: m.key })),
              ]}
              className="w-36"
            />
            <Select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as "all" | FieldCategory)
              }
              options={[
                { label: "All types", value: "all" },
                ...FIELD_CATEGORIES.map((c) => ({ label: c.label, value: c.key })),
              ]}
              className="w-36"
            />
            <Select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              options={[
                { label: "All groups", value: "all" },
                ...groups.map((g) => ({ label: g.name, value: g.id })),
              ]}
              className="w-40"
            />
            <Select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "sortOrder" | "label" | "updated")
              }
              options={[
                { label: "Sort: Order", value: "sortOrder" },
                { label: "Sort: Label A–Z", value: "label" },
                { label: "Sort: Updated", value: "updated" },
              ]}
              className="w-36"
            />
          </div>
        </div>

        {selectedIds.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#1a63eb]/30 bg-[#ebf3ff]/60 px-4 py-2 text-[12.5px]">
            <span className="font-medium text-text-primary">
              {selectedIds.length} field(s) selected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  bulkSetFieldStatus(selectedIds, "active");
                  setSelectedIds([]);
                }}
              >
                Bulk Activate
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  bulkSetFieldStatus(selectedIds, "inactive");
                  setSelectedIds([]);
                }}
              >
                Bulk Deactivate
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="text-rose-600 hover:bg-rose-50"
                onClick={() => {
                  bulkSoftDeleteFields(selectedIds);
                  setSelectedIds([]);
                }}
              >
                Bulk Delete
              </Button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-[12px] text-text-muted hover:text-text-primary"
              >
                Clear
              </button>
            </div>
          </div>
        ) : null}

        {filteredFields.length === 0 ? (
          <EmptyState
            icon={<SlidersHorizontal className="h-5 w-5" />}
            title="No custom fields match your filters"
            description="Create a new field definition or reset active filters."
            action={
              <Button variant="primary" onClick={() => navigate("/fields/create")}>
                Create field
              </Button>
            }
          />
        ) : (
          <DataTable
            columns={columns}
            data={filteredFields}
            rowKey={(f) => f.id}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
            onToggleSelectAll={toggleSelectAll}
            onRowClick={(f) => navigate(`/fields/${f.id}`)}
          />
        )}
      </div>

      {/* Soft Delete with Dependency Inspection */}
      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) softDeleteField(deleteTarget.id);
        }}
        title="Soft-delete custom field?"
        description={`Move "${deleteTarget?.label}" to Recently Deleted?`}
        details={
          deleteTarget ? (
            <div className="space-y-2 rounded-md border border-amber-200 bg-amber-50/70 p-3 text-[12px] text-amber-950">
              <p className="font-semibold">Dependency &amp; Value Check:</p>
              <p>
                • Assigned to{" "}
                <strong>{countDependencies(deleteTarget).formCount}</strong>{" "}
                form(s)
              </p>
              <p>
                • Existing stored values across{" "}
                <strong>{countDependencies(deleteTarget).valueCount}</strong>{" "}
                record(s) will be preserved safely.
              </p>
            </div>
          ) : null
        }
        confirmLabel="Move to trash"
      />

      <ConfirmationDialog
        open={Boolean(permDeleteTarget)}
        onClose={() => setPermDeleteTarget(null)}
        onConfirm={() => {
          if (permDeleteTarget) permanentlyDeleteField(permDeleteTarget.id);
        }}
        title="Permanently purge field?"
        description={`This cannot be undone and detaches "${permDeleteTarget?.label}" from all forms.`}
        confirmLabel="Permanently delete"
      />

      {/* Clone to Module Modal */}
      <Modal
        open={Boolean(cloneTarget)}
        onClose={() => setCloneTarget(null)}
        title="Clone Field to Another Module"
        subtitle={`Duplicate "${cloneTarget?.label}" configuration into another Orgalith module.`}
        footer={
          <>
            <Button variant="outline" onClick={() => setCloneTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (cloneTarget) {
                  cloneFieldToModule(cloneTarget.id, cloneModule);
                  setCloneTarget(null);
                }
              }}
            >
              Clone field
            </Button>
          </>
        }
      >
        <Select
          label="Target module"
          value={cloneModule}
          onChange={(e) => setCloneModule(e.target.value as ModuleKey)}
          options={MODULES_REGISTRY.map((m) => ({ label: m.label, value: m.key }))}
        />
      </Modal>

      {/* Import JSON Modal */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Field Definitions (JSON)"
        subtitle="Paste an exported JSON array of custom field definitions."
        footer={
          <>
            <Button variant="outline" onClick={() => setImportOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                try {
                  const parsed = JSON.parse(importJsonText);
                  if (Array.isArray(parsed)) {
                    importFieldsJson(parsed);
                    setImportOpen(false);
                    setImportJsonText("");
                  }
                } catch {
                  pushToast({
                    title: "Invalid JSON",
                    description: "Please paste a valid JSON array of field objects.",
                    variant: "error",
                  });
                }
              }}
            >
              Import definitions
            </Button>
          </>
        }
      >
        <textarea
          rows={7}
          value={importJsonText}
          onChange={(e) => setImportJsonText(e.target.value)}
          placeholder='[{"label": "T-Shirt Size", "key": "tshirt_size", "module": "hrm", "type": "select", "category": "selection", "groupId": "grp-emp-info", "status": "active", "config": {"options": ["S","M","L","XL"]}}]'
          className="w-full rounded-md border border-border-default bg-white p-3 font-mono text-[12px] text-text-primary focus:border-border-strong focus:outline-none"
        />
      </Modal>
    </div>
  );
}
