import { EyeOff, FileUp, Lock, Star } from "lucide-react";
import { RELATIONSHIP_RECORDS } from "../../../data/fieldTypeCatalog";
import { getComputedFieldValue } from "../../../engine/formulaEngine";
import type {
  CustomFieldDefinition,
  FieldRolePermission,
  FieldTypedValue,
} from "../../../types/customFields.types";
import { cn } from "../../../utils/helpers";

interface FieldRendererProps {
  field: CustomFieldDefinition;
  labelOverride?: string;
  value: FieldTypedValue;
  onChange: (value: FieldTypedValue) => void;
  allValues: Record<string, FieldTypedValue>;
  required?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  optionsOverride?: string[];
  permission?: FieldRolePermission;
  error?: string | null;
}

export function FieldRenderer({
  field,
  labelOverride,
  value,
  onChange,
  allValues,
  required = false,
  readOnly = false,
  disabled = false,
  optionsOverride,
  permission,
  error,
}: FieldRendererProps) {
  const displayLabel = labelOverride || field.label;
  const effectiveReadOnly = readOnly || (permission ? !permission.canWrite : false);
  const masked = Boolean(permission?.maskSensitive);
  const isComputed =
    field.type === "formula" ||
    field.type === "calculated" ||
    field.type === "autonumber";

  const computedVal = isComputed ? getComputedFieldValue(field, allValues) : value;

  if (permission && !permission.canRead) {
    return (
      <div className="rounded-md border border-dashed border-border-default bg-bg-app px-3 py-2.5 text-[12px] text-text-muted">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <EyeOff className="h-3.5 w-3.5" />
          <span>{displayLabel} — Hidden for {permission.role}</span>
        </span>
      </div>
    );
  }

  if (masked) {
    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[12.5px] font-medium text-text-primary">
          <span>{displayLabel}</span>
          <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[10.5px] font-medium text-amber-800">
            <Lock className="h-2.5 w-2.5" />
            Masked
          </span>
        </div>
        <div className="flex h-8 items-center rounded-md border border-border-default bg-bg-app px-3 font-mono text-[12.5px] text-text-muted">
          ••••••••••••
        </div>
      </div>
    );
  }

  const options =
    optionsOverride ??
    field.config.options ??
    RELATIONSHIP_RECORDS[field.type] ??
    ["Option A", "Option B", "Option C"];

  const inputBase = cn(
    "w-full rounded-md border bg-white px-3 text-[13px] text-text-primary placeholder:text-text-placeholder focus:outline-none disabled:bg-bg-app disabled:text-text-muted",
    error
      ? "border-rose-400 focus:border-rose-500"
      : "border-border-default focus:border-border-strong",
    effectiveReadOnly && "bg-bg-app text-text-secondary",
  );

  const renderControl = () => {
    if (isComputed) {
      return (
        <div className="flex h-8 items-center justify-between rounded-md border border-border-default bg-bg-app px-3 text-[13px] font-medium text-text-primary">
          <span>
            {field.config.currencyCode
              ? `${field.config.currencyCode} ${Number(computedVal ?? 0).toLocaleString()}`
              : String(computedVal ?? "—")}
          </span>
          <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-text-muted uppercase">
            {field.type}
          </span>
        </div>
      );
    }

    switch (field.type) {
      case "textarea":
      case "richtext":
      case "address":
        return (
          <textarea
            rows={field.type === "richtext" ? 3 : 2}
            value={String(value ?? "")}
            readOnly={effectiveReadOnly}
            disabled={disabled}
            placeholder={field.placeholder || `Enter ${displayLabel.toLowerCase()}`}
            onChange={(e) => onChange(e.target.value)}
            className={cn(inputBase, "py-2")}
          />
        );

      case "select":
      case "rel_user":
      case "rel_department":
      case "rel_designation":
      case "rel_team":
      case "rel_customer":
      case "rel_project":
      case "rel_lookup":
        return (
          <select
            value={String(value ?? "")}
            disabled={disabled || effectiveReadOnly}
            onChange={(e) => onChange(e.target.value)}
            className={cn(inputBase, "h-8")}
          >
            <option value="">{field.placeholder || "Select..."}</option>
            {options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        );

      case "multiselect":
      case "checkbox": {
        const selected = Array.isArray(value) ? value : [];
        return (
          <div className="flex flex-wrap gap-1.5 rounded-md border border-border-default bg-white p-2">
            {options.map((opt) => {
              const active = selected.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={disabled || effectiveReadOnly}
                  onClick={() => {
                    const next = active
                      ? selected.filter((x) => x !== opt)
                      : [...selected, opt];
                    onChange(next);
                  }}
                  className={cn(
                    "rounded border px-2 py-0.5 text-[11.5px] font-medium transition-colors",
                    active
                      ? "border-[#1a63eb] bg-[#ebf3ff] text-[#1e40af]"
                      : "border-border-default bg-bg-app text-text-secondary hover:bg-bg-subtle",
                  )}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        );
      }

      case "radio":
        return (
          <div className="flex flex-wrap gap-3 pt-1">
            {options.map((opt) => (
              <label
                key={opt}
                className="inline-flex items-center gap-1.5 text-[12.5px] text-text-primary"
              >
                <input
                  type="radio"
                  name={field.key}
                  checked={String(value ?? "") === opt}
                  disabled={disabled || effectiveReadOnly}
                  onChange={() => onChange(opt)}
                  className="accent-[#1a63eb]"
                />
                <span>{opt}</span>
              </label>
            ))}
          </div>
        );

      case "toggle":
      case "boolean": {
        const checked = Boolean(value);
        return (
          <button
            type="button"
            role="switch"
            aria-checked={checked}
            disabled={disabled || effectiveReadOnly}
            onClick={() => onChange(!checked)}
            className={cn(
              "inline-flex h-8 items-center gap-2 rounded-md border px-3 text-[12.5px] font-medium transition-colors",
              checked
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-border-default bg-bg-app text-text-secondary",
            )}
          >
            <span
              className={cn(
                "inline-flex h-4 w-7 items-center rounded-full p-0.5 transition-colors",
                checked ? "bg-emerald-600 justify-end" : "bg-zinc-300 justify-start",
              )}
            >
              <span className="h-3 w-3 rounded-full bg-white" />
            </span>
            <span>{field.type === "boolean" ? (checked ? "Yes" : "No") : checked ? "Enabled" : "Disabled"}</span>
          </button>
        );
      }

      case "rating": {
        const maxStars = field.config.max ?? 5;
        const current = Number(value ?? 0);
        return (
          <div className="flex h-8 items-center gap-1">
            {Array.from({ length: maxStars }, (_, i) => i + 1).map((score) => (
              <button
                key={score}
                type="button"
                disabled={disabled || effectiveReadOnly}
                onClick={() => onChange(score)}
                className="p-0.5"
                aria-label={`Rate ${score}`}
              >
                <Star
                  className={cn(
                    "h-4 w-4",
                    score <= current
                      ? "fill-amber-400 text-amber-400"
                      : "text-zinc-300",
                  )}
                />
              </button>
            ))}
            <span className="ml-1.5 text-[12px] text-text-muted">
              {current}/{maxStars}
            </span>
          </div>
        );
      }

      case "daterange": {
        const range =
          typeof value === "object" && value !== null && !Array.isArray(value)
            ? value
            : { start: "", end: "" };
        return (
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={range.start}
              disabled={disabled || effectiveReadOnly}
              onChange={(e) => onChange({ ...range, start: e.target.value })}
              className={cn(inputBase, "h-8")}
            />
            <input
              type="date"
              value={range.end}
              disabled={disabled || effectiveReadOnly}
              onChange={(e) => onChange({ ...range, end: e.target.value })}
              className={cn(inputBase, "h-8")}
            />
          </div>
        );
      }

      case "file":
      case "multifile":
      case "image":
      case "document":
      case "attachment":
        return (
          <div className="flex items-center gap-2 rounded-md border border-border-default bg-bg-app/60 px-3 py-1.5">
            <FileUp className="h-4 w-4 shrink-0 text-text-muted" />
            <input
              type="text"
              value={String(value ?? "")}
              readOnly={effectiveReadOnly}
              disabled={disabled}
              placeholder={field.placeholder || "filename.pdf"}
              onChange={(e) => onChange(e.target.value)}
              className="w-full bg-transparent text-[12.5px] text-text-primary placeholder:text-text-placeholder focus:outline-none"
            />
          </div>
        );

      case "color":
        return (
          <div className="flex h-8 items-center gap-2 rounded-md border border-border-default bg-white px-2">
            <input
              type="color"
              value={String(value || "#1a63eb")}
              disabled={disabled || effectiveReadOnly}
              onChange={(e) => onChange(e.target.value)}
              className="h-5 w-7 cursor-pointer border-0 bg-transparent p-0"
            />
            <span className="font-mono text-[12px] text-text-secondary">
              {String(value || "#1a63eb")}
            </span>
          </div>
        );

      default: {
        const htmlType =
          field.type === "integer" ||
          field.type === "decimal" ||
          field.type === "currency" ||
          field.type === "percentage"
            ? "number"
            : field.type === "date"
              ? "date"
              : field.type === "time"
                ? "time"
                : field.type === "datetime"
                  ? "datetime-local"
                  : field.type === "password"
                    ? "password"
                    : field.type === "email"
                      ? "email"
                      : field.type === "url"
                        ? "url"
                        : "text";
        return (
          <input
            type={htmlType}
            value={value === null || value === undefined ? "" : String(value)}
            readOnly={effectiveReadOnly}
            disabled={disabled}
            placeholder={field.placeholder}
            onChange={(e) =>
              onChange(
                htmlType === "number"
                  ? e.target.value === ""
                    ? ""
                    : Number(e.target.value)
                  : e.target.value,
              )
            }
            className={cn(inputBase, "h-8")}
          />
        );
      }
    }
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[12.5px] font-medium text-text-primary">
          {displayLabel}
          {required ? <span className="ml-0.5 text-rose-600">*</span> : null}
        </label>
        <div className="flex items-center gap-1.5">
          {effectiveReadOnly ? (
            <span className="rounded bg-bg-subtle px-1.5 py-0.5 text-[10px] font-medium text-text-muted">
              Read-only
            </span>
          ) : null}
          {field.unique ? (
            <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700">
              Unique
            </span>
          ) : null}
        </div>
      </div>

      {renderControl()}

      {error ? (
        <p className="text-[11.5px] font-medium text-rose-600">{error}</p>
      ) : field.description ? (
        <p className="text-[11px] text-text-muted">{field.description}</p>
      ) : null}
    </div>
  );
}
