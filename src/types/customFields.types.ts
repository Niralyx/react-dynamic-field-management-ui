export type ModuleKey =
  | "hrm"
  | "crm"
  | "projects"
  | "users"
  | "assets"
  | "finance"
  | "recruitment";

export type FieldCategory =
  | "text"
  | "numeric"
  | "selection"
  | "datetime"
  | "file"
  | "relationship"
  | "advanced";

export type FieldType =
  | "text"
  | "textarea"
  | "richtext"
  | "email"
  | "url"
  | "phone"
  | "password"
  | "integer"
  | "decimal"
  | "currency"
  | "percentage"
  | "rating"
  | "autonumber"
  | "select"
  | "multiselect"
  | "radio"
  | "checkbox"
  | "toggle"
  | "boolean"
  | "date"
  | "time"
  | "datetime"
  | "daterange"
  | "timerange"
  | "duration"
  | "file"
  | "multifile"
  | "image"
  | "document"
  | "attachment"
  | "rel_user"
  | "rel_department"
  | "rel_designation"
  | "rel_team"
  | "rel_customer"
  | "rel_project"
  | "rel_lookup"
  | "address"
  | "location"
  | "color"
  | "signature"
  | "formula"
  | "calculated";

export type FieldStatus = "active" | "inactive" | "archived" | "deleted";

export type RoleName =
  | "Owner"
  | "HR Admin"
  | "Manager"
  | "Employee"
  | "Finance Auditor";

export interface FieldTypeSpecificConfig {
  options?: string[];
  defaultOption?: string;
  searchable?: boolean;
  min?: number;
  max?: number;
  precision?: number;
  currencyCode?: string;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  patternMessage?: string;
  minDate?: string;
  maxDate?: string;
  dateFormat?: string;
  allowedExtensions?: string[];
  maxFileSizeMb?: number;
  targetModule?: ModuleKey;
  lookupRecords?: string[];
  formulaExpression?: string;
  autoNumberPrefix?: string;
  cascadingParentKey?: string;
  cascadingOptionsMap?: Record<string, string[]>;
}

export interface CustomFieldDefinition {
  id: string;
  organizationId: string;
  module: ModuleKey;
  key: string;
  label: string;
  type: FieldType;
  category: FieldCategory;
  description: string;
  placeholder: string;
  defaultValue: string;
  required: boolean;
  unique: boolean;
  hidden: boolean;
  readOnly: boolean;
  disabled: boolean;
  sortOrder: number;
  groupId: string;
  status: FieldStatus;
  isGlobalTemplate?: boolean;
  isDeprecated?: boolean;
  config: FieldTypeSpecificConfig;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  createdBy: string;
}

export interface FieldGroupDefinition {
  id: string;
  organizationId: string;
  module: ModuleKey;
  name: string;
  description: string;
  icon: string;
  sortOrder: number;
  collapsible: boolean;
  collapsedByDefault: boolean;
  visible: boolean;
  allowedRoles: RoleName[];
  conditionSummary?: string;
}

export type FieldWidth = "full" | "half" | "third";
export type FieldAlign = "left" | "center" | "right";
export type FormLayoutMode = "single" | "two-column" | "three-column" | "tabs";

export interface FormFieldAssignment {
  id: string;
  fieldId: string;
  groupId: string;
  sortOrder: number;
  width: FieldWidth;
  align: FieldAlign;
  overrideLabel?: string;
  required: boolean;
  hidden: boolean;
  readOnly: boolean;
  disabled: boolean;
  defaultValue?: string;
  showInProfile: boolean;
  showInList: boolean;
}

export interface FormVersionSnapshot {
  version: number;
  publishedAt: string;
  publishedBy: string;
  note: string;
  layoutMode: FormLayoutMode;
  assignments: FormFieldAssignment[];
}

export interface FormDefinition {
  id: string;
  organizationId: string;
  module: ModuleKey;
  entityType: string;
  name: string;
  code: string;
  formKind: "create" | "edit" | "profile";
  description: string;
  layoutMode: FormLayoutMode;
  status: "published" | "draft";
  version: number;
  updatedAt: string;
  groupIds: string[];
  assignments: FormFieldAssignment[];
  draftAssignments?: FormFieldAssignment[];
  versionHistory: FormVersionSnapshot[];
}

export type ConditionOperator =
  | "equals"
  | "not_equals"
  | "contains"
  | "greater_than"
  | "less_than"
  | "is_empty"
  | "is_not_empty";

export interface ConditionClause {
  id: string;
  sourceFieldKey: string;
  operator: ConditionOperator;
  value: string;
}

export type ConditionalActionType =
  | "show"
  | "hide"
  | "require"
  | "optional"
  | "enable"
  | "disable"
  | "set_default"
  | "filter_options";

export interface ConditionalRule {
  id: string;
  name: string;
  module: ModuleKey;
  formId?: string;
  logic: "AND" | "OR";
  clauses: ConditionClause[];
  targetType: "field" | "group";
  targetId: string;
  targetFieldKey?: string;
  action: ConditionalActionType;
  actionValue?: string;
  priority: number;
  enabled: boolean;
}

export interface FieldRolePermission {
  role: RoleName;
  canRead: boolean;
  canWrite: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  maskSensitive: boolean;
  allowExport: boolean;
  allowSearch: boolean;
}

export interface FieldPermissionPolicy {
  fieldId: string;
  allowedDepartments: string[];
  allowedTeams: string[];
  restrictedUsers: string[];
  roleRules: FieldRolePermission[];
}

export type FieldTypedValue =
  | string
  | number
  | boolean
  | string[]
  | { start: string; end: string }
  | null;

export interface CustomFieldRecord {
  id: string;
  organizationId: string;
  module: ModuleKey;
  entityType: string;
  recordId: string;
  recordTitle: string;
  recordSubtitle: string;
  formId: string;
  updatedAt: string;
  values: Record<string, FieldTypedValue>;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  category: "field" | "group" | "form" | "rule" | "permission" | "value" | "settings";
  target: string;
  previousValue?: string;
  newValue?: string;
  timestamp: string;
  result: "Success" | "Blocked";
}

export interface EngineSettings {
  organizationName: string;
  organizationId: string;
  activePreviewRole: RoleName;
  strictUniqueValidation: boolean;
  preserveValuesOnDeactivate: boolean;
  softDeleteRetentionDays: number;
  defaultDateFormat: string;
  defaultCurrency: string;
  webhookEnabled: boolean;
  webhookUrl: string;
  apiKeyHint: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "info" | "warning" | "error";
}
