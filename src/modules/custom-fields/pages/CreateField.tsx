import { ArrowLeft, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button, Input, PageHeader, Select } from "../../../components/common";
import { MODULES_REGISTRY } from "../../../data/fieldTypeCatalog";
import { useFieldEngine } from "../../../hooks/useFieldEngine";
import type {
  FieldCategory,
  FieldStatus,
  FieldType,
  FieldTypedValue,
  ModuleKey,
} from "../../../types/customFields.types";
import { slugifyKey } from "../../../utils/helpers";
import { FieldTypeSelector } from "../components/FieldTypeSelector";
import { FieldRenderer } from "../renderers/FieldRenderer";

const GLOBAL_TEMPLATES: Array<{
  title: string;
  label: string;
  key: string;
  type: FieldType;
  category: FieldCategory;
  options?: string[];
  pattern?: string;
}> = [
  {
    title: "T-Shirt Size (Selection)",
    label: "Employee T-Shirt Size",
    key: "employee_tshirt_size",
    type: "select",
    category: "selection",
    options: ["XS", "S", "M", "L", "XL", "XXL"],
  },
  {
    title: "Warranty Expiry (Date)",
    label: "Hardware Warranty Expiry",
    key: "warranty_expiry_date",
    type: "date",
    category: "datetime",
  },
  {
    title: "Tax GSTIN (Regex Text)",
    label: "Vendor GSTIN Code",
    key: "vendor_gstin",
    type: "text",
    category: "text",
    pattern: "^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$",
  },
];

export function CreateField({ mode = "create" }: { mode?: "create" | "edit" }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { fields, groups, createField, updateField } = useFieldEngine();

  const existing = mode === "edit" ? fields.find((f) => f.id === id) : undefined;

  const [label, setLabel] = useState(existing?.label ?? "");
  const [key, setKey] = useState(existing?.key ?? "");
  const [keyTouched, setKeyTouched] = useState(Boolean(existing));
  const [moduleKey, setModuleKey] = useState<ModuleKey>(existing?.module ?? "hrm");
  const [groupId, setGroupId] = useState(
    existing?.groupId ?? groups.find((g) => g.module === "hrm")?.id ?? "",
  );
  const [type, setType] = useState<FieldType>(existing?.type ?? "text");
  const [category, setCategory] = useState<FieldCategory>(
    existing?.category ?? "text",
  );
  const [description, setDescription] = useState(existing?.description ?? "");
  const [placeholder, setPlaceholder] = useState(existing?.placeholder ?? "");
  const [defaultValue, setDefaultValue] = useState(existing?.defaultValue ?? "");
  const [status, setStatus] = useState<FieldStatus>(existing?.status ?? "active");
  const [sortOrder, setSortOrder] = useState(String(existing?.sortOrder ?? 5));

  const [required, setRequired] = useState(existing?.required ?? false);
  const [unique, setUnique] = useState(existing?.unique ?? false);
  const [hidden, setHidden] = useState(existing?.hidden ?? false);
  const [readOnly, setReadOnly] = useState(existing?.readOnly ?? false);
  const [disabled, setDisabled] = useState(existing?.disabled ?? false);

  // Type-specific config state
  const [optionsText, setOptionsText] = useState(
    existing?.config.options?.join(", ") ?? "Option 1, Option 2, Option 3",
  );
  const [searchable, setSearchable] = useState(existing?.config.searchable ?? true);
  const [minNum, setMinNum] = useState(
    existing?.config.min !== undefined ? String(existing.config.min) : "",
  );
  const [maxNum, setMaxNum] = useState(
    existing?.config.max !== undefined ? String(existing.config.max) : "",
  );
  const [precision, setPrecision] = useState(
    String(existing?.config.precision ?? 2),
  );
  const [currencyCode, setCurrencyCode] = useState(
    existing?.config.currencyCode ?? "USD",
  );
  const [minLen, setMinLen] = useState(
    existing?.config.minLength !== undefined
      ? String(existing.config.minLength)
      : "",
  );
  const [maxLen, setMaxLen] = useState(
    existing?.config.maxLength !== undefined
      ? String(existing.config.maxLength)
      : "",
  );
  const [pattern, setPattern] = useState(existing?.config.pattern ?? "");
  const [allowedExt, setAllowedExt] = useState(
    existing?.config.allowedExtensions?.join(", ") ?? ".pdf, .docx, .png",
  );
  const [formulaExpr, setFormulaExpr] = useState(
    existing?.config.formulaExpression ?? "base_salary + annual_bonus",
  );
  const [autoPrefix, setAutoPrefix] = useState(
    existing?.config.autoNumberPrefix ?? "ORG-",
  );

  const [previewVal, setPreviewVal] = useState<FieldTypedValue>(
    existing?.defaultValue || "",
  );

  const moduleGroups = groups.filter((g) => g.module === moduleKey);
  const safeGroupId = moduleGroups.some((g) => g.id === groupId)
    ? groupId
    : (moduleGroups[0]?.id ?? "");

  const parsedOptions = optionsText
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const draftPreviewField = {
    id: existing?.id ?? "preview",
    organizationId: "org_001",
    module: moduleKey,
    key: key || slugifyKey(label) || "preview_key",
    label: label || "Untitled Custom Field",
    type,
    category,
    description: description || "Live preview with your current settings",
    placeholder: placeholder || "Enter value...",
    defaultValue,
    required,
    unique,
    hidden,
    readOnly,
    disabled,
    sortOrder: Number(sortOrder) || 1,
    groupId: safeGroupId,
    status,
    config: {
      options: parsedOptions,
      searchable,
      min: minNum ? Number(minNum) : undefined,
      max: maxNum ? Number(maxNum) : undefined,
      precision: Number(precision) || 2,
      currencyCode,
      minLength: minLen ? Number(minLen) : undefined,
      maxLength: maxLen ? Number(maxLen) : undefined,
      pattern: pattern || undefined,
      allowedExtensions: allowedExt
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      formulaExpression: formulaExpr || undefined,
      autoNumberPrefix: autoPrefix || undefined,
    },
    createdAt: "2026-12-23",
    updatedAt: "2026-12-23",
    createdBy: "Jane Moore",
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!label.trim()) return;
    const finalKey = slugifyKey(key || label);
    const payload = {
      module: moduleKey,
      key: finalKey,
      label: label.trim(),
      type,
      category,
      description: description.trim(),
      placeholder: placeholder.trim(),
      defaultValue,
      required,
      unique,
      hidden,
      readOnly,
      disabled,
      sortOrder: Number(sortOrder) || 1,
      groupId: safeGroupId,
      status,
      config: draftPreviewField.config,
    };

    if (mode === "edit" && existing) {
      updateField(existing.id, payload);
      navigate(`/fields/${existing.id}`);
      return;
    }

    const created = createField(payload);
    navigate(`/fields/${created.id}`);
  };

  return (
    <div className="flex flex-col">
      <PageHeader
        title={mode === "edit" ? `Edit Field: ${existing?.label}` : "Create Custom Field"}
        description="Define centralized field metadata, type-specific constraints, and reuse it across multiple module forms."
        backLink={
          <Link
            to="/fields"
            className="inline-flex items-center gap-1 text-[12px] font-medium text-text-muted hover:text-text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to All Fields</span>
          </Link>
        }
      />

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-6 p-6 xl:grid-cols-[1fr_360px]"
      >
        <div className="space-y-6">
          {mode === "create" ? (
            <div className="rounded-md border border-border-default bg-bg-app/60 p-4">
              <p className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-text-primary">
                <Sparkles className="h-3.5 w-3.5 text-[#1a63eb]" />
                <span>Quick-Start Field Templates</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {GLOBAL_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.key}
                    type="button"
                    onClick={() => {
                      setLabel(tpl.label);
                      setKey(tpl.key);
                      setKeyTouched(true);
                      setType(tpl.type);
                      setCategory(tpl.category);
                      if (tpl.options) setOptionsText(tpl.options.join(", "));
                      if (tpl.pattern) setPattern(tpl.pattern);
                    }}
                    className="rounded-md border border-border-default bg-white px-2.5 py-1 text-[12px] font-medium text-text-secondary hover:border-border-strong hover:text-text-primary"
                  >
                    + {tpl.title}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="space-y-4 rounded-md border border-border-default bg-white p-5">
            <h2 className="text-[14px] font-semibold text-text-primary">
              1. Core Field Definition
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Field Label *"
                value={label}
                onChange={(e) => {
                  const val = e.target.value;
                  setLabel(val);
                  if (!keyTouched) setKey(slugifyKey(val));
                }}
                placeholder="e.g. Work Location"
                required
              />
              <Input
                label="System Field Key *"
                value={key}
                onChange={(e) => {
                  setKeyTouched(true);
                  setKey(slugifyKey(e.target.value));
                }}
                placeholder="employee_work_location"
                hint="Used in forms, rules, and custom_field_values storage"
                required
              />
              <Select
                label="Primary Module"
                value={moduleKey}
                onChange={(e) => setModuleKey(e.target.value as ModuleKey)}
                options={MODULES_REGISTRY.map((m) => ({
                  label: m.label,
                  value: m.key,
                }))}
              />
              <Select
                label="Field Group"
                value={safeGroupId}
                onChange={(e) => setGroupId(e.target.value)}
                options={
                  moduleGroups.length > 0
                    ? moduleGroups.map((g) => ({ label: g.name, value: g.id }))
                    : [{ label: "Default Group", value: "grp-emp-info" }]
                }
              />
              <Input
                label="Placeholder"
                value={placeholder}
                onChange={(e) => setPlaceholder(e.target.value)}
                placeholder="Input hint..."
              />
              <Input
                label="Default Value"
                value={defaultValue}
                onChange={(e) => setDefaultValue(e.target.value)}
                placeholder="Initial value..."
              />
            </div>

            <Input
              label="Field Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what this field captures..."
            />
          </div>

          <div className="space-y-4 rounded-md border border-border-default bg-white p-5">
            <h2 className="text-[14px] font-semibold text-text-primary">
              2. Field Type Library (37+ Types Across 7 Categories)
            </h2>
            <FieldTypeSelector
              value={type}
              onChange={(nextType, nextCat) => {
                setType(nextType);
                setCategory(nextCat);
              }}
            />
          </div>

          <div className="space-y-4 rounded-md border border-border-default bg-white p-5">
            <h2 className="text-[14px] font-semibold text-text-primary">
              3. Type-Specific &amp; Validation Rules
            </h2>

            {category === "selection" ? (
              <div className="space-y-3">
                <Input
                  label="Options (comma-separated)"
                  value={optionsText}
                  onChange={(e) => setOptionsText(e.target.value)}
                />
                <label className="inline-flex items-center gap-2 text-[12.5px] text-text-primary">
                  <input
                    type="checkbox"
                    checked={searchable}
                    onChange={(e) => setSearchable(e.target.checked)}
                    className="rounded accent-[#1a63eb]"
                  />
                  <span>Enable searchable dropdown</span>
                </label>
              </div>
            ) : null}

            {category === "numeric" ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Input
                  label="Minimum Value"
                  type="number"
                  value={minNum}
                  onChange={(e) => setMinNum(e.target.value)}
                />
                <Input
                  label="Maximum Value"
                  type="number"
                  value={maxNum}
                  onChange={(e) => setMaxNum(e.target.value)}
                />
                {type === "currency" ? (
                  <Input
                    label="Currency Code"
                    value={currencyCode}
                    onChange={(e) => setCurrencyCode(e.target.value.toUpperCase())}
                  />
                ) : type === "autonumber" ? (
                  <Input
                    label="Auto-Number Prefix"
                    value={autoPrefix}
                    onChange={(e) => setAutoPrefix(e.target.value)}
                  />
                ) : (
                  <Input
                    label="Decimal Precision"
                    type="number"
                    value={precision}
                    onChange={(e) => setPrecision(e.target.value)}
                  />
                )}
              </div>
            ) : null}

            {category === "text" ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Input
                  label="Min Length"
                  type="number"
                  value={minLen}
                  onChange={(e) => setMinLen(e.target.value)}
                />
                <Input
                  label="Max Length"
                  type="number"
                  value={maxLen}
                  onChange={(e) => setMaxLen(e.target.value)}
                />
                <Input
                  label="Regex Validation Pattern"
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value)}
                  placeholder="^[A-Z]{3}-[0-9]{4}$"
                />
              </div>
            ) : null}

            {category === "file" ? (
              <Input
                label="Allowed File Extensions (comma-separated)"
                value={allowedExt}
                onChange={(e) => setAllowedExt(e.target.value)}
              />
            ) : null}

            {type === "formula" || type === "calculated" ? (
              <Input
                label="Formula Expression"
                value={formulaExpr}
                onChange={(e) => setFormulaExpr(e.target.value)}
                hint="Reference sibling numeric field keys, e.g. base_salary + annual_bonus"
              />
            ) : null}

            <div className="grid grid-cols-2 gap-3 border-t border-border-subtle pt-4 sm:grid-cols-5">
              {[
                { label: "Required", checked: required, set: setRequired },
                { label: "Unique", checked: unique, set: setUnique },
                { label: "Hidden", checked: hidden, set: setHidden },
                { label: "Read Only", checked: readOnly, set: setReadOnly },
                { label: "Disabled", checked: disabled, set: setDisabled },
              ].map((flag) => (
                <label
                  key={flag.label}
                  className="flex items-center gap-2 rounded-md border border-border-default bg-bg-app px-3 py-2 text-[12px] font-medium text-text-primary"
                >
                  <input
                    type="checkbox"
                    checked={flag.checked}
                    onChange={(e) => flag.set(e.target.checked)}
                    className="rounded accent-[#1a63eb]"
                  />
                  <span>{flag.label}</span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Select
                label="Status"
                value={status}
                onChange={(e) => setStatus(e.target.value as FieldStatus)}
                options={[
                  { label: "Active", value: "active" },
                  { label: "Inactive", value: "inactive" },
                  { label: "Archived", value: "archived" },
                ]}
              />
              <Input
                label="Sort Order"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => navigate("/fields")}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {mode === "edit" ? "Save changes" : "Create custom field"}
            </Button>
          </div>
        </div>

        {/* Live Field Preview */}
        <aside className="h-fit space-y-4 rounded-md border border-border-default bg-bg-app/50 p-5">
          <div>
            <h3 className="text-[13.5px] font-semibold text-text-primary">
              Live Field Preview
            </h3>
            <p className="text-[11.5px] text-text-muted">
              Rendered dynamically via Shared FieldRenderer
            </p>
          </div>

          <div className="rounded-md border border-border-default bg-white p-4">
            <FieldRenderer
              field={draftPreviewField}
              value={previewVal}
              onChange={setPreviewVal}
              allValues={{ base_salary: 120000, annual_bonus: 15000 }}
              required={required}
              readOnly={readOnly}
              disabled={disabled}
            />
          </div>

          <div className="rounded-md border border-border-default bg-white p-3.5 text-[11.5px]">
            <p className="font-semibold text-text-primary">Schema Payload</p>
            <pre className="mt-2 max-h-60 overflow-auto rounded bg-bg-app p-2.5 font-mono text-[11px] text-text-secondary">
              {JSON.stringify(
                {
                  key: draftPreviewField.key,
                  module: moduleKey,
                  type,
                  required,
                  unique,
                  status,
                  config: draftPreviewField.config,
                },
                null,
                2,
              )}
            </pre>
          </div>
        </aside>
      </form>
    </div>
  );
}
