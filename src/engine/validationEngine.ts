import type {
  CustomFieldDefinition,
  CustomFieldRecord,
  FieldTypedValue,
} from "../types/customFields.types";

export interface ValidationContext {
  effectiveRequired: boolean;
  effectiveHidden: boolean;
  effectiveDisabled: boolean;
  allRecords: CustomFieldRecord[];
  currentRecordId?: string;
  strictUnique: boolean;
}

export function validateFieldValue(
  field: CustomFieldDefinition,
  value: FieldTypedValue | undefined,
  ctx: ValidationContext,
): string | null {
  if (ctx.effectiveHidden || ctx.effectiveDisabled) return null;

  const isEmpty =
    value === null ||
    value === undefined ||
    (typeof value === "string" && value.trim() === "") ||
    (Array.isArray(value) && value.length === 0) ||
    (typeof value === "object" &&
      !Array.isArray(value) &&
      !value.start &&
      !value.end);

  if (ctx.effectiveRequired && isEmpty) {
    return `${field.label} is required.`;
  }
  if (isEmpty) return null;

  // Unique check across records
  if (field.unique && ctx.strictUnique) {
    const normalized = String(value).trim().toLowerCase();
    const conflict = ctx.allRecords.find(
      (r) =>
        r.recordId !== ctx.currentRecordId &&
        String(r.values[field.key] ?? "")
          .trim()
          .toLowerCase() === normalized,
    );
    if (conflict) {
      return `Value must be unique — already used by "${conflict.recordTitle}".`;
    }
  }

  // String length & format rules
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (
      field.config.minLength !== undefined &&
      trimmed.length < field.config.minLength
    ) {
      return `${field.label} must be at least ${field.config.minLength} characters.`;
    }
    if (
      field.config.maxLength !== undefined &&
      trimmed.length > field.config.maxLength
    ) {
      return `${field.label} must be at most ${field.config.maxLength} characters.`;
    }
    if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return "Enter a valid email address.";
    }
    if (field.type === "url" && !/^https?:\/\/\S+\.\S+/.test(trimmed)) {
      return "Enter a valid URL starting with http:// or https://.";
    }
    if (
      field.type === "phone" &&
      !/^[+]?[\d\s\-().]{7,20}$/.test(trimmed)
    ) {
      return "Enter a valid phone number.";
    }
    if (field.config.pattern) {
      try {
        const re = new RegExp(field.config.pattern);
        if (!re.test(trimmed)) {
          return (
            field.config.patternMessage ||
            `${field.label} does not match the required format.`
          );
        }
      } catch {
        // Ignore invalid custom regex pattern
      }
    }
  }

  // Numeric bounds
  if (
    field.type === "integer" ||
    field.type === "decimal" ||
    field.type === "currency" ||
    field.type === "percentage" ||
    field.type === "rating"
  ) {
    const num = Number(value);
    if (Number.isNaN(num)) {
      return `${field.label} must be a valid number.`;
    }
    if (field.type === "integer" && !Number.isInteger(num)) {
      return `${field.label} must be a whole integer.`;
    }
    if (field.config.min !== undefined && num < field.config.min) {
      return `${field.label} cannot be less than ${field.config.min}.`;
    }
    if (field.config.max !== undefined && num > field.config.max) {
      return `${field.label} cannot exceed ${field.config.max}.`;
    }
  }

  // Date bounds
  if (field.type === "date" && typeof value === "string") {
    if (field.config.minDate && value < field.config.minDate) {
      return `${field.label} cannot be earlier than ${field.config.minDate}.`;
    }
    if (field.config.maxDate && value > field.config.maxDate) {
      return `${field.label} cannot be after ${field.config.maxDate}.`;
    }
  }

  // Date range ordering
  if (
    field.type === "daterange" &&
    typeof value === "object" &&
    !Array.isArray(value)
  ) {
    if (value.start && value.end && value.end < value.start) {
      return "End date must be on or after start date.";
    }
  }

  // File extension check
  if (
    (field.type === "file" ||
      field.type === "document" ||
      field.type === "image" ||
      field.type === "attachment") &&
    typeof value === "string" &&
    field.config.allowedExtensions &&
    field.config.allowedExtensions.length > 0
  ) {
    const lower = value.toLowerCase();
    const ok = field.config.allowedExtensions.some((ext) =>
      lower.endsWith(ext.toLowerCase().startsWith(".") ? ext.toLowerCase() : `.${ext.toLowerCase()}`),
    );
    if (!ok) {
      return `Allowed file types: ${field.config.allowedExtensions.join(", ")}`;
    }
  }

  return null;
}
