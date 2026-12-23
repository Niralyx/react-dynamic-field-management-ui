import type {
  FieldCategory,
  FieldType,
  ModuleKey,
  RoleName,
} from "../types/customFields.types";

export interface ModuleMeta {
  key: ModuleKey;
  label: string;
  entityLabel: string;
  description: string;
  badgeTone: string;
}

export const MODULES_REGISTRY: ModuleMeta[] = [
  {
    key: "hrm",
    label: "HRM",
    entityLabel: "Employee",
    description: "Employee profiles, onboarding, contracts, and payroll metadata",
    badgeTone: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    key: "crm",
    label: "CRM",
    entityLabel: "Lead / Deal",
    description: "Leads, contacts, customer accounts, and pipeline deals",
    badgeTone: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    key: "projects",
    label: "Project Management",
    entityLabel: "Project / Task",
    description: "Projects, milestones, tasks, and sprint metadata",
    badgeTone: "bg-violet-50 text-violet-700 border-violet-200",
  },
  {
    key: "users",
    label: "User Management",
    entityLabel: "User Account",
    description: "Workspace directory attributes, compliance, and security tags",
    badgeTone: "bg-zinc-100 text-zinc-700 border-zinc-200",
  },
  {
    key: "assets",
    label: "Asset Management",
    entityLabel: "Asset",
    description: "IT hardware, serial numbers, processor specs, and warranties",
    badgeTone: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    key: "finance",
    label: "Finance",
    entityLabel: "Invoice / Expense",
    description: "Invoices, cost centers, tax codes, and expense approvals",
    badgeTone: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    key: "recruitment",
    label: "Recruitment",
    entityLabel: "Candidate",
    description: "Applicant tracking, interview scorecards, and offer terms",
    badgeTone: "bg-rose-50 text-rose-700 border-rose-200",
  },
];

export interface FieldCategoryMeta {
  key: FieldCategory;
  label: string;
  description: string;
}

export const FIELD_CATEGORIES: FieldCategoryMeta[] = [
  { key: "text", label: "Text Fields", description: "Single line, multiline, formatted contact & secure inputs" },
  { key: "numeric", label: "Numeric Fields", description: "Integers, decimals, currencies, percentages, ratings & auto-IDs" },
  { key: "selection", label: "Selection Fields", description: "Dropdowns, multi-selects, radio choices, checkboxes & toggles" },
  { key: "datetime", label: "Date & Time", description: "Dates, times, date/time ranges and durations" },
  { key: "file", label: "File Fields", description: "Single/multiple files, images, documents & attachments" },
  { key: "relationship", label: "Relationship Fields", description: "Cross-module lookups for users, departments, projects & customers" },
  { key: "advanced", label: "Advanced Fields", description: "Addresses, geo-locations, colors, signatures & formulas" },
];

export interface FieldTypeCatalogItem {
  type: FieldType;
  category: FieldCategory;
  label: string;
  description: string;
}

export const FIELD_TYPE_CATALOG: FieldTypeCatalogItem[] = [
  // Text
  { type: "text", category: "text", label: "Single Line Text", description: "Short plain text up to 255 characters" },
  { type: "textarea", category: "text", label: "Multiline Text", description: "Paragraph notes or extended descriptions" },
  { type: "richtext", category: "text", label: "Rich Text", description: "Formatted prose with headings and bullet notes" },
  { type: "email", category: "text", label: "Email", description: "Validated email address format" },
  { type: "url", category: "text", label: "URL", description: "Validated web link starting with http(s)" },
  { type: "phone", category: "text", label: "Phone", description: "International or domestic phone number" },
  { type: "password", category: "text", label: "Password / Secret", description: "Masked sensitive text entry" },
  // Numeric
  { type: "integer", category: "numeric", label: "Integer", description: "Whole numbers without decimals" },
  { type: "decimal", category: "numeric", label: "Decimal", description: "Floating-point number with configurable precision" },
  { type: "currency", category: "numeric", label: "Currency", description: "Monetary amount with ISO currency code" },
  { type: "percentage", category: "numeric", label: "Percentage", description: "0–100% numeric ratio input" },
  { type: "rating", category: "numeric", label: "Rating", description: "1–5 star score selector" },
  { type: "autonumber", category: "numeric", label: "Auto Number", description: "Automatically sequenced ID with prefix" },
  // Selection
  { type: "select", category: "selection", label: "Dropdown", description: "Single-option searchable or static select" },
  { type: "multiselect", category: "selection", label: "Multi-Select", description: "Choose multiple tag options" },
  { type: "radio", category: "selection", label: "Radio Group", description: "Inline mutually exclusive options" },
  { type: "checkbox", category: "selection", label: "Checkbox", description: "Multi-item check list or acknowledgment" },
  { type: "toggle", category: "selection", label: "Toggle Switch", description: "Visual on/off boolean switch" },
  { type: "boolean", category: "selection", label: "Yes / No", description: "Explicit Yes or No binary choice" },
  // Date & Time
  { type: "date", category: "datetime", label: "Date", description: "Calendar date with min/max bounds" },
  { type: "time", category: "datetime", label: "Time", description: "24h or 12h clock time picker" },
  { type: "datetime", category: "datetime", label: "Date & Time", description: "Combined timestamp selector" },
  { type: "daterange", category: "datetime", label: "Date Range", description: "Start and end date window" },
  { type: "timerange", category: "datetime", label: "Time Range", description: "Shift or slot start/end time window" },
  { type: "duration", category: "datetime", label: "Duration", description: "Hours/minutes elapsed value" },
  // File
  { type: "file", category: "file", label: "Single File", description: "Upload one file with extension & size checks" },
  { type: "multifile", category: "file", label: "Multiple Files", description: "Attach multiple supporting files" },
  { type: "image", category: "file", label: "Image", description: "PNG/JPG/WEBP visual upload" },
  { type: "document", category: "file", label: "Document", description: "PDF/DOCX contract or policy upload" },
  { type: "attachment", category: "file", label: "Attachment", description: "General file attachment slot" },
  // Relationship
  { type: "rel_user", category: "relationship", label: "User Lookup", description: "Link to an active workspace user" },
  { type: "rel_department", category: "relationship", label: "Department Lookup", description: "Link to an organization department" },
  { type: "rel_designation", category: "relationship", label: "Designation Lookup", description: "Link to a job title / grade" },
  { type: "rel_team", category: "relationship", label: "Team Lookup", description: "Link to a functional team" },
  { type: "rel_customer", category: "relationship", label: "Customer Lookup", description: "Link to a CRM customer record" },
  { type: "rel_project", category: "relationship", label: "Project Lookup", description: "Link to a Project Management record" },
  { type: "rel_lookup", category: "relationship", label: "Generic Record Lookup", description: "Dynamic cross-module record reference" },
  // Advanced
  { type: "address", category: "advanced", label: "Address", description: "Structured street, city & postal entry" },
  { type: "location", category: "advanced", label: "Location / Geo", description: "Office site or lat/lng coordinates" },
  { type: "color", category: "advanced", label: "Color Picker", description: "Hex swatch selector for tags or themes" },
  { type: "signature", category: "advanced", label: "Signature", description: "Typed or drawn approval signature" },
  { type: "formula", category: "advanced", label: "Formula Field", description: "Live expression computed from sibling fields" },
  { type: "calculated", category: "advanced", label: "Calculated Field", description: "Read-only aggregated business value" },
];

export const ROLES_LIST: RoleName[] = [
  "Owner",
  "HR Admin",
  "Manager",
  "Employee",
  "Finance Auditor",
];

export const RELATIONSHIP_RECORDS: Record<string, string[]> = {
  rel_user: ["Jane Moore", "Priya Nair", "Arjun Mehta", "Sofia Chen", "Liam Patel"],
  rel_department: ["Engineering", "Human Resources", "Revenue Operations", "Finance", "Security"],
  rel_designation: ["Staff Engineer", "HR Business Partner", "Account Executive", "Engineering Manager", "Analyst"],
  rel_team: ["Platform Core", "People Ops", "Enterprise Sales", "IT Governance"],
  rel_customer: ["Quantum Innovations", "Pinnacle Software", "Vistula Software", "Dynamo Systems"],
  rel_project: ["Q1 Platform Migration", "SOC 2 Type II Readiness", "Enterprise Billing v3"],
  rel_lookup: ["EMP-001", "AST-088", "DEAL-101", "INV-2026-44"],
};

export function getFieldTypeMeta(type: FieldType): FieldTypeCatalogItem {
  return (
    FIELD_TYPE_CATALOG.find((item) => item.type === type) ??
    FIELD_TYPE_CATALOG[0]
  );
}

export function getModuleMeta(moduleKey: ModuleKey): ModuleMeta {
  return (
    MODULES_REGISTRY.find((m) => m.key === moduleKey) ?? MODULES_REGISTRY[0]
  );
}
