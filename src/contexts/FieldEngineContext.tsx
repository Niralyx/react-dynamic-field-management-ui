import { useEffect, useState, type ReactNode } from "react";
import seedJson from "../data/seedData.json";
import { detectCircularDependency } from "../engine/conditionalEngine";
import type {
  AuditLogEntry,
  ConditionalRule,
  CustomFieldDefinition,
  CustomFieldRecord,
  EngineSettings,
  FieldGroupDefinition,
  FieldPermissionPolicy,
  FieldStatus,
  FieldTypedValue,
  FormDefinition,
  FormFieldAssignment,
  FormLayoutMode,
  ModuleKey,
  RoleName,
  ToastMessage,
} from "../types/customFields.types";
import { nowTimestamp, slugifyKey, todayIso } from "../utils/helpers";
import { FieldEngineContext } from "./field-engine-context";

const STORAGE_KEY = "orgalith.dynamic-fields.v1";

interface SeedShape {
  settings: EngineSettings;
  groups: FieldGroupDefinition[];
  fields: CustomFieldDefinition[];
  forms: FormDefinition[];
  rules: ConditionalRule[];
  permissions: FieldPermissionPolicy[];
  records: CustomFieldRecord[];
  auditLogs: AuditLogEntry[];
}

const INITIAL_DATA = seedJson as unknown as SeedShape;

function loadState<T>(key: keyof SeedShape): T {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_DATA[key] as unknown as T;
    const parsed = JSON.parse(raw) as Partial<SeedShape>;
    return (parsed[key] ?? INITIAL_DATA[key]) as unknown as T;
  } catch {
    return INITIAL_DATA[key] as unknown as T;
  }
}

export function FieldEngineProvider({ children }: { children: ReactNode }) {
  const [fields, setFields] = useState<CustomFieldDefinition[]>(() =>
    loadState("fields"),
  );
  const [groups, setGroups] = useState<FieldGroupDefinition[]>(() =>
    loadState("groups"),
  );
  const [forms, setForms] = useState<FormDefinition[]>(() => loadState("forms"));
  const [rules, setRules] = useState<ConditionalRule[]>(() =>
    loadState("rules"),
  );
  const [permissions, setPermissions] = useState<FieldPermissionPolicy[]>(() =>
    loadState("permissions"),
  );
  const [records, setRecords] = useState<CustomFieldRecord[]>(() =>
    loadState("records"),
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    loadState("auditLogs"),
  );
  const [settings, setSettings] = useState<EngineSettings>(() =>
    loadState("settings"),
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          settings,
          groups,
          fields,
          forms,
          rules,
          permissions,
          records,
          auditLogs,
        }),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [settings, groups, fields, forms, rules, permissions, records, auditLogs]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushToast = (toast: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => dismissToast(id), 3600);
  };

  const appendLog = (
    entry: Omit<AuditLogEntry, "id" | "actor" | "timestamp">,
  ) => {
    const log: AuditLogEntry = {
      ...entry,
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      actor: "Jane Moore",
      timestamp: nowTimestamp(),
    };
    setAuditLogs((prev) => [log, ...prev]);
  };

  // --- Fields CRUD ---
  const createField = (
    payload: Omit<
      CustomFieldDefinition,
      "id" | "organizationId" | "createdAt" | "updatedAt" | "createdBy"
    >,
  ): CustomFieldDefinition => {
    const cleanKey = slugifyKey(payload.key || payload.label);
    const created: CustomFieldDefinition = {
      ...payload,
      id: `fld-${Date.now()}`,
      organizationId: settings.organizationId,
      key: cleanKey || `field_${Date.now()}`,
      createdAt: todayIso(),
      updatedAt: todayIso(),
      createdBy: "Jane Moore",
    };
    setFields((prev) => [created, ...prev]);
    appendLog({
      action: "Created custom field",
      category: "field",
      target: `${created.label} (${created.key})`,
      previousValue: "None",
      newValue: `${created.type} · ${created.module.toUpperCase()}`,
      result: "Success",
    });
    pushToast({
      title: "Custom field created",
      description: `${created.label} is ready to assign to forms.`,
      variant: "success",
    });
    return created;
  };

  const updateField = (
    fieldId: string,
    patch: Partial<CustomFieldDefinition>,
  ) => {
    const existing = fields.find((f) => f.id === fieldId);
    if (!existing) return;
    setFields((prev) =>
      prev.map((f) =>
        f.id === fieldId ? { ...f, ...patch, updatedAt: todayIso() } : f,
      ),
    );
    appendLog({
      action: "Updated field configuration",
      category: "field",
      target: `${patch.label ?? existing.label} (${existing.key})`,
      previousValue: existing.label,
      newValue: patch.label ?? "Updated properties",
      result: "Success",
    });
    pushToast({
      title: "Field updated",
      description: `Changes to "${patch.label ?? existing.label}" synced across linked forms.`,
      variant: "success",
    });
  };

  const duplicateField = (fieldId: string): CustomFieldDefinition | null => {
    const source = fields.find((f) => f.id === fieldId);
    if (!source) return null;
    const copy: CustomFieldDefinition = {
      ...JSON.parse(JSON.stringify(source)),
      id: `fld-${Date.now()}`,
      label: `${source.label} Copy`,
      key: `${source.key}_copy_${String(Date.now()).slice(-4)}`,
      status: "active",
      createdAt: todayIso(),
      updatedAt: todayIso(),
      createdBy: "Jane Moore",
    };
    setFields((prev) => [copy, ...prev]);
    appendLog({
      action: "Duplicated field",
      category: "field",
      target: copy.label,
      previousValue: source.key,
      newValue: copy.key,
      result: "Success",
    });
    pushToast({
      title: "Field duplicated",
      description: `Created "${copy.label}" from "${source.label}".`,
      variant: "success",
    });
    return copy;
  };

  const cloneFieldToModule = (
    fieldId: string,
    targetModule: ModuleKey,
    targetGroupId?: string,
  ): CustomFieldDefinition | null => {
    const source = fields.find((f) => f.id === fieldId);
    if (!source) return null;
    const fallbackGroup =
      targetGroupId ||
      groups.find((g) => g.module === targetModule)?.id ||
      source.groupId;
    const cloned: CustomFieldDefinition = {
      ...JSON.parse(JSON.stringify(source)),
      id: `fld-${Date.now()}`,
      module: targetModule,
      groupId: fallbackGroup,
      key: `${targetModule}_${source.key}`,
      status: "active",
      createdAt: todayIso(),
      updatedAt: todayIso(),
      createdBy: "Jane Moore",
    };
    setFields((prev) => [cloned, ...prev]);
    appendLog({
      action: `Cloned field to ${targetModule.toUpperCase()}`,
      category: "field",
      target: cloned.label,
      previousValue: source.module.toUpperCase(),
      newValue: targetModule.toUpperCase(),
      result: "Success",
    });
    pushToast({
      title: "Field cloned across modules",
      description: `Cloned "${cloned.label}" into ${targetModule.toUpperCase()}.`,
      variant: "success",
    });
    return cloned;
  };

  const setFieldStatus = (fieldId: string, status: FieldStatus) => {
    const existing = fields.find((f) => f.id === fieldId);
    if (!existing || existing.status === status) return;
    setFields((prev) =>
      prev.map((f) =>
        f.id === fieldId ? { ...f, status, updatedAt: todayIso() } : f,
      ),
    );
    appendLog({
      action: `Changed field status to ${status}`,
      category: "field",
      target: `${existing.label} (${existing.key})`,
      previousValue: existing.status,
      newValue: status,
      result: "Success",
    });
    pushToast({
      title: `Field ${status}`,
      description:
        status === "inactive" && settings.preserveValuesOnDeactivate
          ? `${existing.label} deactivated. Existing record values are safely preserved.`
          : `${existing.label} marked as ${status}.`,
      variant: status === "active" ? "success" : "info",
    });
  };

  const bulkSetFieldStatus = (fieldIds: string[], status: FieldStatus) => {
    if (fieldIds.length === 0) return;
    setFields((prev) =>
      prev.map((f) =>
        fieldIds.includes(f.id) ? { ...f, status, updatedAt: todayIso() } : f,
      ),
    );
    appendLog({
      action: `Bulk set ${fieldIds.length} field(s) to ${status}`,
      category: "field",
      target: `${fieldIds.length} fields`,
      previousValue: "Mixed",
      newValue: status,
      result: "Success",
    });
    pushToast({
      title: "Bulk update complete",
      description: `Updated ${fieldIds.length} field(s) to ${status}.`,
      variant: "success",
    });
  };

  const softDeleteField = (fieldId: string) => {
    const existing = fields.find((f) => f.id === fieldId);
    if (!existing) return;
    setFields((prev) =>
      prev.map((f) =>
        f.id === fieldId
          ? {
              ...f,
              status: "deleted",
              deletedAt: todayIso(),
              updatedAt: todayIso(),
            }
          : f,
      ),
    );
    appendLog({
      action: "Soft-deleted custom field",
      category: "field",
      target: `${existing.label} (${existing.key})`,
      previousValue: existing.status,
      newValue: "Deleted (recoverable)",
      result: "Success",
    });
    pushToast({
      title: "Field moved to Recently Deleted",
      description: `${existing.label} can be restored for ${settings.softDeleteRetentionDays} days. Stored values were preserved.`,
      variant: "warning",
    });
  };

  const bulkSoftDeleteFields = (fieldIds: string[]) => {
    if (fieldIds.length === 0) return;
    setFields((prev) =>
      prev.map((f) =>
        fieldIds.includes(f.id)
          ? {
              ...f,
              status: "deleted",
              deletedAt: todayIso(),
              updatedAt: todayIso(),
            }
          : f,
      ),
    );
    appendLog({
      action: "Bulk soft-deleted fields",
      category: "field",
      target: `${fieldIds.length} field(s)`,
      previousValue: "Active/Inactive",
      newValue: "Deleted",
      result: "Success",
    });
    pushToast({
      title: "Fields moved to trash",
      description: `Soft-deleted ${fieldIds.length} field(s).`,
      variant: "warning",
    });
  };

  const restoreField = (fieldId: string) => {
    const existing = fields.find((f) => f.id === fieldId);
    if (!existing) return;
    setFields((prev) =>
      prev.map((f) =>
        f.id === fieldId
          ? {
              ...f,
              status: "active",
              deletedAt: undefined,
              updatedAt: todayIso(),
            }
          : f,
      ),
    );
    appendLog({
      action: "Restored deleted field",
      category: "field",
      target: `${existing.label} (${existing.key})`,
      previousValue: "Deleted",
      newValue: "Active",
      result: "Success",
    });
    pushToast({
      title: "Field restored",
      description: `${existing.label} is active again.`,
      variant: "success",
    });
  };

  const permanentlyDeleteField = (fieldId: string) => {
    const existing = fields.find((f) => f.id === fieldId);
    if (!existing) return;
    setFields((prev) => prev.filter((f) => f.id !== fieldId));
    setForms((prev) =>
      prev.map((form) => ({
        ...form,
        assignments: form.assignments.filter((a) => a.fieldId !== fieldId),
      })),
    );
    setRules((prev) => prev.filter((r) => r.targetId !== fieldId));
    appendLog({
      action: "Permanently deleted field",
      category: "field",
      target: `${existing.label} (${existing.key})`,
      previousValue: "Deleted",
      newValue: "Purged",
      result: "Success",
    });
    pushToast({
      title: "Field permanently deleted",
      description: `Removed "${existing.label}" and detached form references.`,
      variant: "info",
    });
  };

  const importFieldsJson = (items: CustomFieldDefinition[]): number => {
    const existingKeys = new Set(fields.map((f) => f.key));
    const additions = items
      .filter((item) => item.label && item.key && !existingKeys.has(item.key))
      .map((item, idx) => ({
        ...item,
        id: `fld-${Date.now()}-${idx}`,
        organizationId: settings.organizationId,
        createdAt: todayIso(),
        updatedAt: todayIso(),
      }));
    if (additions.length === 0) return 0;
    setFields((prev) => [...additions, ...prev]);
    appendLog({
      action: "Imported field definitions",
      category: "field",
      target: `${additions.length} imported field(s)`,
      previousValue: `${fields.length} fields`,
      newValue: `${fields.length + additions.length} fields`,
      result: "Success",
    });
    pushToast({
      title: "Definitions imported",
      description: `Added ${additions.length} new custom field definition(s).`,
      variant: "success",
    });
    return additions.length;
  };

  // --- Groups ---
  const createGroup = (
    payload: Omit<FieldGroupDefinition, "id" | "organizationId">,
  ): FieldGroupDefinition => {
    const created: FieldGroupDefinition = {
      ...payload,
      id: `grp-${Date.now()}`,
      organizationId: settings.organizationId,
    };
    setGroups((prev) => [...prev, created]);
    appendLog({
      action: "Created field group",
      category: "group",
      target: created.name,
      previousValue: "None",
      newValue: created.module.toUpperCase(),
      result: "Success",
    });
    pushToast({
      title: "Field group created",
      description: `${created.name} added to ${created.module.toUpperCase()}.`,
      variant: "success",
    });
    return created;
  };

  const updateGroup = (
    groupId: string,
    patch: Partial<FieldGroupDefinition>,
  ) => {
    const existing = groups.find((g) => g.id === groupId);
    if (!existing) return;
    setGroups((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, ...patch } : g)),
    );
    appendLog({
      action: "Updated field group",
      category: "group",
      target: patch.name ?? existing.name,
      previousValue: existing.name,
      newValue: patch.name ?? existing.name,
      result: "Success",
    });
    pushToast({
      title: "Group saved",
      description: `Updated "${patch.name ?? existing.name}".`,
      variant: "success",
    });
  };

  const deleteGroup = (groupId: string): { ok: boolean; reason?: string } => {
    const existing = groups.find((g) => g.id === groupId);
    if (!existing) return { ok: false, reason: "Group not found." };
    const attached = fields.filter(
      (f) => f.groupId === groupId && f.status !== "deleted",
    );
    if (attached.length > 0) {
      const msg = `${attached.length} active/inactive field(s) belong to "${existing.name}". Reassign them first.`;
      pushToast({ title: "Group in use", description: msg, variant: "warning" });
      return { ok: false, reason: msg };
    }
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
    appendLog({
      action: "Deleted field group",
      category: "group",
      target: existing.name,
      previousValue: existing.module.toUpperCase(),
      newValue: "Removed",
      result: "Success",
    });
    pushToast({
      title: "Group deleted",
      description: `Removed "${existing.name}".`,
      variant: "info",
    });
    return { ok: true };
  };

  const moveGroupOrder = (groupId: string, direction: "up" | "down") => {
    const target = groups.find((g) => g.id === groupId);
    if (!target) return;
    const siblingGroups = [...groups]
      .filter((g) => g.module === target.module)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const idx = siblingGroups.findIndex((g) => g.id === groupId);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= siblingGroups.length) return;
    const other = siblingGroups[swapIdx];
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id === target.id) return { ...g, sortOrder: other.sortOrder };
        if (g.id === other.id) return { ...g, sortOrder: target.sortOrder };
        return g;
      }),
    );
  };

  // --- Forms & Builder ---
  const createForm = (
    payload: Omit<
      FormDefinition,
      "id" | "organizationId" | "version" | "updatedAt" | "versionHistory"
    >,
  ): FormDefinition => {
    const created: FormDefinition = {
      ...payload,
      id: `frm-${Date.now()}`,
      organizationId: settings.organizationId,
      version: 1,
      updatedAt: todayIso(),
      versionHistory: [],
    };
    setForms((prev) => [created, ...prev]);
    appendLog({
      action: "Created form configuration",
      category: "form",
      target: created.name,
      previousValue: "None",
      newValue: `${created.module.toUpperCase()} (${created.formKind})`,
      result: "Success",
    });
    pushToast({
      title: "Form created",
      description: `${created.name} registered in ${created.module.toUpperCase()}.`,
      variant: "success",
    });
    return created;
  };

  const updateFormMeta = (formId: string, patch: Partial<FormDefinition>) => {
    setForms((prev) =>
      prev.map((f) =>
        f.id === formId ? { ...f, ...patch, updatedAt: todayIso() } : f,
      ),
    );
  };

  const cloneForm = (formId: string, newName: string): FormDefinition | null => {
    const source = forms.find((f) => f.id === formId);
    if (!source) return null;
    const cloned: FormDefinition = {
      ...JSON.parse(JSON.stringify(source)),
      id: `frm-${Date.now()}`,
      name: newName.trim() || `${source.name} Copy`,
      code: slugifyKey(newName || `${source.code}_copy`),
      status: "draft",
      version: 1,
      updatedAt: todayIso(),
      versionHistory: [],
    };
    setForms((prev) => [cloned, ...prev]);
    appendLog({
      action: "Cloned form configuration",
      category: "form",
      target: cloned.name,
      previousValue: source.name,
      newValue: cloned.code,
      result: "Success",
    });
    pushToast({
      title: "Form cloned",
      description: `Created "${cloned.name}" with ${cloned.assignments.length} field assignments.`,
      variant: "success",
    });
    return cloned;
  };

  const saveFormAssignments = (
    formId: string,
    assignments: FormFieldAssignment[],
    layoutMode: FormLayoutMode,
    publish: boolean,
    note?: string,
  ) => {
    const existing = forms.find((f) => f.id === formId);
    if (!existing) return;
    const usedGroups = Array.from(new Set(assignments.map((a) => a.groupId)));

    setForms((prev) =>
      prev.map((form) => {
        if (form.id !== formId) return form;
        if (!publish) {
          return {
            ...form,
            layoutMode,
            status: "draft",
            draftAssignments: assignments,
            updatedAt: todayIso(),
          };
        }
        const nextVersion = form.version + 1;
        return {
          ...form,
          layoutMode,
          status: "published",
          version: nextVersion,
          groupIds: usedGroups.length > 0 ? usedGroups : form.groupIds,
          assignments,
          draftAssignments: undefined,
          updatedAt: todayIso(),
          versionHistory: [
            {
              version: nextVersion,
              publishedAt: nowTimestamp(),
              publishedBy: "Jane Moore",
              note: note?.trim() || "Updated form layout & field overrides",
              layoutMode,
              assignments: JSON.parse(JSON.stringify(assignments)),
            },
            ...form.versionHistory,
          ],
        };
      }),
    );

    appendLog({
      action: publish
        ? `Published form v${existing.version + 1}`
        : "Saved form draft",
      category: "form",
      target: existing.name,
      previousValue: `v${existing.version} (${existing.assignments.length} fields)`,
      newValue: `${publish ? `v${existing.version + 1}` : "Draft"} (${assignments.length} fields)`,
      result: "Success",
    });
    pushToast({
      title: publish ? "Form published" : "Draft saved",
      description: publish
        ? `${existing.name} v${existing.version + 1} is now live.`
        : `Saved draft layout for ${existing.name}.`,
      variant: publish ? "success" : "info",
    });
  };

  const rollbackFormVersion = (formId: string, version: number) => {
    const existing = forms.find((f) => f.id === formId);
    const snapshot = existing?.versionHistory.find((v) => v.version === version);
    if (!existing || !snapshot || snapshot.assignments.length === 0) {
      pushToast({
        title: "Snapshot unavailable",
        description: "Baseline seed snapshots cannot be rolled back directly.",
        variant: "warning",
      });
      return;
    }
    saveFormAssignments(
      formId,
      snapshot.assignments,
      snapshot.layoutMode,
      true,
      `Rolled back to v${version}`,
    );
  };

  // --- Conditional Rules ---
  const createRule = (payload: Omit<ConditionalRule, "id">) => {
    const candidateId = `rule-${Date.now()}`;
    const cycleError = detectCircularDependency(rules, fields, {
      id: candidateId,
      clauses: payload.clauses,
      targetId: payload.targetId,
      targetType: payload.targetType,
    });
    if (cycleError) {
      appendLog({
        action: "Blocked circular conditional rule",
        category: "rule",
        target: payload.name,
        previousValue: "Validation",
        newValue: cycleError,
        result: "Blocked",
      });
      pushToast({
        title: "Circular dependency blocked",
        description: cycleError,
        variant: "error",
      });
      return { ok: false, error: cycleError };
    }
    const created: ConditionalRule = { ...payload, id: candidateId };
    setRules((prev) => [created, ...prev]);
    appendLog({
      action: "Created conditional rule",
      category: "rule",
      target: created.name,
      previousValue: "None",
      newValue: `${created.action} (${created.logic})`,
      result: "Success",
    });
    pushToast({
      title: "Rule added",
      description: `${created.name} is active.`,
      variant: "success",
    });
    return { ok: true, rule: created };
  };

  const updateRule = (ruleId: string, patch: Partial<ConditionalRule>) => {
    setRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, ...patch } : r)),
    );
  };

  const toggleRuleEnabled = (ruleId: string) => {
    const target = rules.find((r) => r.id === ruleId);
    if (!target) return;
    setRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, enabled: !r.enabled } : r)),
    );
    appendLog({
      action: target.enabled ? "Disabled rule" : "Enabled rule",
      category: "rule",
      target: target.name,
      previousValue: target.enabled ? "Enabled" : "Disabled",
      newValue: target.enabled ? "Disabled" : "Enabled",
      result: "Success",
    });
  };

  const deleteRule = (ruleId: string) => {
    const target = rules.find((r) => r.id === ruleId);
    if (!target) return;
    setRules((prev) => prev.filter((r) => r.id !== ruleId));
    appendLog({
      action: "Deleted conditional rule",
      category: "rule",
      target: target.name,
      previousValue: target.action,
      newValue: "Removed",
      result: "Success",
    });
    pushToast({
      title: "Rule deleted",
      description: `Removed "${target.name}".`,
      variant: "info",
    });
  };

  // --- Permissions ---
  const upsertFieldPermission = (policy: FieldPermissionPolicy) => {
    setPermissions((prev) => {
      const exists = prev.some((p) => p.fieldId === policy.fieldId);
      if (exists) {
        return prev.map((p) => (p.fieldId === policy.fieldId ? policy : p));
      }
      return [...prev, policy];
    });
    const fieldName =
      fields.find((f) => f.id === policy.fieldId)?.label ?? policy.fieldId;
    appendLog({
      action: "Updated field-level permissions",
      category: "permission",
      target: fieldName,
      previousValue: "Previous matrix",
      newValue: `${policy.roleRules.filter((r) => r.maskSensitive).length} masked role(s)`,
      result: "Success",
    });
  };

  const setActivePreviewRole = (role: RoleName) => {
    setSettings((prev) => ({ ...prev, activePreviewRole: role }));
  };

  // --- Field Values ---
  const saveRecordValues = (
    recordId: string,
    values: Record<string, FieldTypedValue>,
  ) => {
    const target = records.find((r) => r.id === recordId);
    if (!target) return;
    setRecords((prev) =>
      prev.map((r) =>
        r.id === recordId
          ? { ...r, values, updatedAt: nowTimestamp() }
          : r,
      ),
    );
    appendLog({
      action: "Updated custom field values",
      category: "value",
      target: `${target.recordTitle} (${target.recordId})`,
      previousValue: `${Object.keys(target.values).length} keys`,
      newValue: `${Object.keys(values).length} validated keys`,
      result: "Success",
    });
    pushToast({
      title: "Record values saved",
      description: `Validated & stored values for ${target.recordTitle}.`,
      variant: "success",
    });
  };

  const createRecordEntry = (
    module: ModuleKey,
    formId: string,
    recordTitle: string,
    recordSubtitle: string,
    values: Record<string, FieldTypedValue>,
  ): CustomFieldRecord => {
    const newRec: CustomFieldRecord = {
      id: `rec-${Date.now()}`,
      organizationId: settings.organizationId,
      module,
      entityType: module === "hrm" ? "employee" : module,
      recordId: `${module}_${String(Date.now()).slice(-4)}`,
      recordTitle: recordTitle.trim() || "New Record",
      recordSubtitle: recordSubtitle.trim() || "Custom Fields Storage",
      formId,
      updatedAt: nowTimestamp(),
      values,
    };
    setRecords((prev) => [newRec, ...prev]);
    appendLog({
      action: "Stored new custom field record",
      category: "value",
      target: `${newRec.recordTitle} (${newRec.recordId})`,
      previousValue: "None",
      newValue: `${Object.keys(values).length} typed field(s)`,
      result: "Success",
    });
    pushToast({
      title: "Record created",
      description: `Saved values for ${newRec.recordTitle}.`,
      variant: "success",
    });
    return newRec;
  };

  const bulkImportRecords = (rows: CustomFieldRecord[]): number => {
    if (rows.length === 0) return 0;
    setRecords((prev) => [...rows, ...prev]);
    appendLog({
      action: "Bulk imported custom field values",
      category: "value",
      target: `${rows.length} record(s)`,
      previousValue: `${records.length} records`,
      newValue: `${records.length + rows.length} records`,
      result: "Success",
    });
    pushToast({
      title: "Values imported",
      description: `Stored ${rows.length} record value document(s).`,
      variant: "success",
    });
    return rows.length;
  };

  // --- Settings ---
  const updateSettings = (patch: Partial<EngineSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    appendLog({
      action: "Updated engine settings",
      category: "settings",
      target: "Global Custom Fields Configuration",
      previousValue: "Previous config",
      newValue: "Saved",
      result: "Success",
    });
    pushToast({
      title: "Settings updated",
      description: "Engine defaults and webhook options saved.",
      variant: "success",
    });
  };

  const rotateApiKey = (): string => {
    const next = `org_cf_live_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
    setSettings((prev) => ({ ...prev, apiKeyHint: next }));
    appendLog({
      action: "Rotated Custom Fields API key",
      category: "settings",
      target: "REST API Access Token",
      previousValue: settings.apiKeyHint,
      newValue: `${next.slice(0, 14)}••••`,
      result: "Success",
    });
    pushToast({
      title: "API key rotated",
      description: "Generated a new Custom Fields Engine API key.",
      variant: "warning",
    });
    return next;
  };

  const resetAllData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setFields(INITIAL_DATA.fields);
    setGroups(INITIAL_DATA.groups);
    setForms(INITIAL_DATA.forms);
    setRules(INITIAL_DATA.rules);
    setPermissions(INITIAL_DATA.permissions);
    setRecords(INITIAL_DATA.records);
    setAuditLogs(INITIAL_DATA.auditLogs);
    setSettings(INITIAL_DATA.settings);
    pushToast({
      title: "Seed data restored",
      description: "All definitions, forms, rules, and values reset to initial defaults.",
      variant: "info",
    });
  };

  return (
    <FieldEngineContext.Provider
      value={{
        fields,
        groups,
        forms,
        rules,
        permissions,
        records,
        auditLogs,
        settings,
        toasts,
        dismissToast,
        pushToast,
        createField,
        updateField,
        duplicateField,
        cloneFieldToModule,
        setFieldStatus,
        bulkSetFieldStatus,
        softDeleteField,
        bulkSoftDeleteFields,
        restoreField,
        permanentlyDeleteField,
        importFieldsJson,
        createGroup,
        updateGroup,
        deleteGroup,
        moveGroupOrder,
        createForm,
        updateFormMeta,
        cloneForm,
        saveFormAssignments,
        rollbackFormVersion,
        createRule,
        updateRule,
        toggleRuleEnabled,
        deleteRule,
        upsertFieldPermission,
        setActivePreviewRole,
        saveRecordValues,
        createRecordEntry,
        bulkImportRecords,
        updateSettings,
        rotateApiKey,
        resetAllData,
      }}
    >
      {children}
    </FieldEngineContext.Provider>
  );
}
