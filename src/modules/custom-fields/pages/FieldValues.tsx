import { Database, Download, Eye, Lock, Plus, Upload } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Button,
  Input,
  Modal,
  PageHeader,
  SearchInput,
  Select,
} from "../../../components/common";
import { MODULES_REGISTRY, getModuleMeta } from "../../../data/fieldTypeCatalog";
import { getComputedFieldValue } from "../../../engine/formulaEngine";
import { resolveFieldPermission } from "../../../engine/permissionEngine";
import { useFieldEngine } from "../../../hooks/useFieldEngine";
import { useUIContext } from "../../../hooks/useUIContext";
import type { CustomFieldRecord, ModuleKey } from "../../../types/customFields.types";
import { downloadJson } from "../../../utils/helpers";
import { DynamicFormRenderer } from "../renderers/DynamicFormRenderer";

export function FieldValues() {
  const { globalSearchQuery } = useUIContext();
  const {
    records,
    fields,
    forms,
    permissions,
    settings,
    saveRecordValues,
    createRecordEntry,
    bulkImportRecords,
    pushToast,
  } = useFieldEngine();

  const [moduleFilter, setModuleFilter] = useState<"all" | ModuleKey>("all");
  const [localSearch, setLocalSearch] = useState("");
  const [editingRecord, setEditingRecord] = useState<CustomFieldRecord | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");

  const [newModule, setNewModule] = useState<ModuleKey>("hrm");
  const [newTitle, setNewTitle] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");

  const q = (localSearch || globalSearchQuery).trim().toLowerCase();

  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      if (moduleFilter !== "all" && rec.module !== moduleFilter) return false;
      if (!q) return true;
      return (
        rec.recordTitle.toLowerCase().includes(q) ||
        rec.recordId.toLowerCase().includes(q) ||
        JSON.stringify(rec.values).toLowerCase().includes(q)
      );
    });
  }, [records, moduleFilter, q]);

  const activeFormForRecord = editingRecord
    ? forms.find((f) => f.id === editingRecord.formId) ??
      forms.find((f) => f.module === editingRecord.module)
    : undefined;

  const handleCreateRecord = () => {
    if (!newTitle.trim()) return;
    const form = forms.find((f) => f.module === newModule) ?? forms[0];
    const created = createRecordEntry(
      newModule,
      form.id,
      newTitle.trim(),
      newSubtitle.trim(),
      {},
    );
    setNewTitle("");
    setNewSubtitle("");
    setCreateOpen(false);
    setEditingRecord(created);
  };

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Centralized Field Values Storage"
        description="Typed custom field values stored separately from field definitions (`custom_field_values`) across modules."
        actions={
          <>
            <Button
              variant="outline"
              leftIcon={<Upload className="h-3.5 w-3.5" />}
              onClick={() => setImportOpen(true)}
            >
              Bulk Import
            </Button>
            <Button
              variant="outline"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={() => {
                downloadJson("orgalith-custom-field-values.json", filteredRecords);
                pushToast({
                  title: "Values exported",
                  description: `Exported ${filteredRecords.length} record document(s).`,
                  variant: "info",
                });
              }}
            >
              Bulk Export
            </Button>
            <Button
              variant="primary"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => setCreateOpen(true)}
            >
              New record
            </Button>
          </>
        }
      />

      <div className="space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={localSearch}
              onChange={setLocalSearch}
              placeholder="Search record ID, name, or value..."
              className="w-64"
            />
            <Select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value as "all" | ModuleKey)}
              options={[
                { label: "All modules", value: "all" },
                ...MODULES_REGISTRY.map((m) => ({ label: m.label, value: m.key })),
              ]}
              className="w-40"
            />
          </div>
          <span className="text-[12px] text-text-muted">
            Viewing as <strong>{settings.activePreviewRole}</strong>
          </span>
        </div>

        <div className="space-y-3">
          {filteredRecords.map((rec) => {
            const mod = getModuleMeta(rec.module);
            const entries = Object.entries(rec.values);

            return (
              <div
                key={rec.id}
                className="rounded-md border border-border-default bg-white p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Database className="h-4 w-4 text-[#1a63eb]" />
                      <h3 className="text-[14px] font-semibold text-text-primary">
                        {rec.recordTitle}
                      </h3>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10.5px] font-medium ${mod.badgeTone}`}
                      >
                        {mod.label}
                      </span>
                      <span className="font-mono text-[11px] text-text-muted">
                        recordId: {rec.recordId}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-text-muted">
                      {rec.recordSubtitle} · Updated {rec.updatedAt}
                    </p>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Eye className="h-3.5 w-3.5" />}
                    onClick={() => setEditingRecord(rec)}
                  >
                    Open Dynamic Form
                  </Button>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {entries.map(([key, val]) => {
                    const def = fields.find((f) => f.key === key);
                    const perm = def
                      ? resolveFieldPermission(
                          permissions,
                          def.id,
                          settings.activePreviewRole,
                        )
                      : null;

                    if (perm && !perm.canRead) {
                      return (
                        <div
                          key={key}
                          className="rounded border border-dashed border-border-default bg-bg-app px-3 py-2 text-[12px] text-text-muted"
                        >
                          <p className="font-medium">{def?.label ?? key}</p>
                          <p className="mt-0.5">Hidden for {perm.role}</p>
                        </div>
                      );
                    }

                    const displayValue = perm?.maskSensitive
                      ? "••••••••"
                      : Array.isArray(val)
                        ? val.join(", ")
                        : typeof val === "object" && val !== null
                          ? `${val.start} → ${val.end}`
                          : String(val ?? "—");

                    return (
                      <div
                        key={key}
                        className="rounded border border-border-subtle bg-bg-app/50 px-3 py-2 text-[12px]"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-medium text-text-secondary">
                            {def?.label ?? key}
                          </span>
                          {perm?.maskSensitive ? (
                            <Lock className="h-3 w-3 text-amber-600" />
                          ) : null}
                        </div>
                        <p className="mt-0.5 truncate font-mono text-[12px] font-medium text-text-primary">
                          {displayValue}
                        </p>
                      </div>
                    );
                  })}

                  {/* Computed Formula Fields Preview */}
                  {fields
                    .filter(
                      (f) =>
                        f.module === rec.module &&
                        f.status === "active" &&
                        (f.type === "formula" || f.type === "calculated"),
                    )
                    .map((cf) => {
                      const perm = resolveFieldPermission(
                        permissions,
                        cf.id,
                        settings.activePreviewRole,
                      );
                      if (!perm.canRead) return null;
                      const computed = getComputedFieldValue(cf, rec.values);
                      return (
                        <div
                          key={cf.id}
                          className="rounded border border-blue-200 bg-blue-50/40 px-3 py-2 text-[12px]"
                        >
                          <span className="font-medium text-blue-900">
                            {cf.label} (Formula)
                          </span>
                          <p className="mt-0.5 font-mono text-[12px] font-semibold text-blue-950">
                            {perm.maskSensitive
                              ? "••••••••"
                              : `${cf.config.currencyCode ?? ""} ${Number(computed ?? 0).toLocaleString()}`}
                          </p>
                        </div>
                      );
                    })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit Record via Shared DynamicFormRenderer */}
      <Modal
        open={Boolean(editingRecord && activeFormForRecord)}
        onClose={() => setEditingRecord(null)}
        title={
          editingRecord
            ? `Dynamic Record Editor — ${editingRecord.recordTitle}`
            : "Edit Record"
        }
        subtitle={
          activeFormForRecord
            ? `Form: ${activeFormForRecord.name} · recordId: ${editingRecord?.recordId}`
            : undefined
        }
        maxWidthClass="max-w-3xl"
      >
        {editingRecord && activeFormForRecord ? (
          <div className="max-h-[72vh] overflow-y-auto pr-1">
            <DynamicFormRenderer
              key={editingRecord.id}
              form={activeFormForRecord}
              initialValues={editingRecord.values}
              currentRecordId={editingRecord.recordId}
              submitLabel="Validate & Update Record Values"
              onValidSubmit={(vals) => {
                saveRecordValues(editingRecord.id, vals);
                setEditingRecord(null);
              }}
            />
          </div>
        ) : null}
      </Modal>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Record Value Document"
        subtitle="Creates a record entry stored separately from module schemas."
        footer={
          <>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCreateRecord}>
              Continue to dynamic form
            </Button>
          </>
        }
      >
        <div className="space-y-3.5">
          <Select
            label="Module"
            value={newModule}
            onChange={(e) => setNewModule(e.target.value as ModuleKey)}
            options={MODULES_REGISTRY.map((m) => ({
              label: m.label,
              value: m.key,
            }))}
          />
          <Input
            label="Record Title *"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="e.g. Maya Patel"
          />
          <Input
            label="Subtitle / Context"
            value={newSubtitle}
            onChange={(e) => setNewSubtitle(e.target.value)}
            placeholder="e.g. Senior Designer · Hybrid"
          />
        </div>
      </Modal>

      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Bulk Import Custom Field Values (JSON)"
        subtitle="Paste an array of CustomFieldRecord objects."
        footer={
          <>
            <Button variant="outline" onClick={() => setImportOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                try {
                  const parsed = JSON.parse(importText);
                  if (Array.isArray(parsed)) {
                    bulkImportRecords(parsed);
                    setImportOpen(false);
                    setImportText("");
                  }
                } catch {
                  pushToast({
                    title: "Invalid JSON",
                    description: "Paste a valid array of record objects.",
                    variant: "error",
                  });
                }
              }}
            >
              Import values
            </Button>
          </>
        }
      >
        <textarea
          rows={6}
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
          placeholder='[{"id": "rec-99", "organizationId": "org_001", "module": "finance", "entityType": "invoice", "recordId": "inv_999", "recordTitle": "Cloudflare Enterprise", "recordSubtitle": "Q4 Renewal", "formId": "frm-fin-invoice", "updatedAt": "2026-12-23", "values": {"cost_center_code": "CC-9010"}}]'
          className="w-full rounded-md border border-border-default p-3 font-mono text-[12px]"
        />
      </Modal>
    </div>
  );
}
