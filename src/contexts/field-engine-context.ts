import { createContext } from "react";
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

export interface FieldEngineContextValue {
  fields: CustomFieldDefinition[];
  groups: FieldGroupDefinition[];
  forms: FormDefinition[];
  rules: ConditionalRule[];
  permissions: FieldPermissionPolicy[];
  records: CustomFieldRecord[];
  auditLogs: AuditLogEntry[];
  settings: EngineSettings;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, "id">) => void;

  // Fields CRUD & Lifecycle
  createField: (
    payload: Omit<
      CustomFieldDefinition,
      "id" | "organizationId" | "createdAt" | "updatedAt" | "createdBy"
    >,
  ) => CustomFieldDefinition;
  updateField: (fieldId: string, patch: Partial<CustomFieldDefinition>) => void;
  duplicateField: (fieldId: string) => CustomFieldDefinition | null;
  cloneFieldToModule: (
    fieldId: string,
    targetModule: ModuleKey,
    targetGroupId?: string,
  ) => CustomFieldDefinition | null;
  setFieldStatus: (fieldId: string, status: FieldStatus) => void;
  bulkSetFieldStatus: (fieldIds: string[], status: FieldStatus) => void;
  softDeleteField: (fieldId: string) => void;
  bulkSoftDeleteFields: (fieldIds: string[]) => void;
  restoreField: (fieldId: string) => void;
  permanentlyDeleteField: (fieldId: string) => void;
  importFieldsJson: (items: CustomFieldDefinition[]) => number;

  // Groups
  createGroup: (
    payload: Omit<FieldGroupDefinition, "id" | "organizationId">,
  ) => FieldGroupDefinition;
  updateGroup: (groupId: string, patch: Partial<FieldGroupDefinition>) => void;
  deleteGroup: (groupId: string) => { ok: boolean; reason?: string };
  moveGroupOrder: (groupId: string, direction: "up" | "down") => void;

  // Forms & Builder
  createForm: (
    payload: Omit<
      FormDefinition,
      | "id"
      | "organizationId"
      | "version"
      | "updatedAt"
      | "versionHistory"
    >,
  ) => FormDefinition;
  updateFormMeta: (formId: string, patch: Partial<FormDefinition>) => void;
  cloneForm: (formId: string, newName: string) => FormDefinition | null;
  saveFormAssignments: (
    formId: string,
    assignments: FormFieldAssignment[],
    layoutMode: FormLayoutMode,
    publish: boolean,
    note?: string,
  ) => void;
  rollbackFormVersion: (formId: string, version: number) => void;

  // Conditional Rules
  createRule: (payload: Omit<ConditionalRule, "id">) => {
    ok: boolean;
    error?: string;
    rule?: ConditionalRule;
  };
  updateRule: (ruleId: string, patch: Partial<ConditionalRule>) => void;
  toggleRuleEnabled: (ruleId: string) => void;
  deleteRule: (ruleId: string) => void;

  // Permissions
  upsertFieldPermission: (policy: FieldPermissionPolicy) => void;
  setActivePreviewRole: (role: RoleName) => void;

  // Values Storage
  saveRecordValues: (
    recordId: string,
    values: Record<string, FieldTypedValue>,
  ) => void;
  createRecordEntry: (
    module: ModuleKey,
    formId: string,
    recordTitle: string,
    recordSubtitle: string,
    values: Record<string, FieldTypedValue>,
  ) => CustomFieldRecord;
  bulkImportRecords: (rows: CustomFieldRecord[]) => number;

  // Settings
  updateSettings: (patch: Partial<EngineSettings>) => void;
  rotateApiKey: () => string;
  resetAllData: () => void;
}

export const FieldEngineContext = createContext<
  FieldEngineContextValue | undefined
>(undefined);
