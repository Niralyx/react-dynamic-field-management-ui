import { ChevronDown, ChevronRight, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "../../../components/common";
import { evaluateConditionalRules } from "../../../engine/conditionalEngine";
import { resolveFieldPermission } from "../../../engine/permissionEngine";
import { validateFieldValue } from "../../../engine/validationEngine";
import { useFieldEngine } from "../../../hooks/useFieldEngine";
import type {
  FieldTypedValue,
  FormDefinition,
  FormFieldAssignment,
  FormLayoutMode,
} from "../../../types/customFields.types";
import { cn } from "../../../utils/helpers";
import { FieldRenderer } from "./FieldRenderer";

interface DynamicFormRendererProps {
  form: FormDefinition;
  assignmentsOverride?: FormFieldAssignment[];
  layoutOverride?: FormLayoutMode;
  initialValues?: Record<string, FieldTypedValue>;
  currentRecordId?: string;
  submitLabel?: string;
  onValidSubmit?: (values: Record<string, FieldTypedValue>) => void;
}

export function DynamicFormRenderer({
  form,
  assignmentsOverride,
  layoutOverride,
  initialValues,
  currentRecordId,
  submitLabel = "Validate & Save Values",
  onValidSubmit,
}: DynamicFormRendererProps) {
  const { fields, groups, rules, permissions, records, settings, pushToast } =
    useFieldEngine();

  const assignments = assignmentsOverride ?? form.assignments;
  const layoutMode = layoutOverride ?? form.layoutMode;

  const [values, setValues] = useState<Record<string, FieldTypedValue>>(() => {
    const base: Record<string, FieldTypedValue> = {};
    for (const asg of assignments) {
      const def = fields.find((f) => f.id === asg.fieldId);
      if (!def) continue;
      if (initialValues && initialValues[def.key] !== undefined) {
        base[def.key] = initialValues[def.key];
      } else if (asg.defaultValue !== undefined) {
        base[def.key] = asg.defaultValue;
      } else if (def.defaultValue) {
        base[def.key] = def.defaultValue;
      }
    }
    return base;
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [activeTabGroupId, setActiveTabGroupId] = useState<string>("");

  const formRules = rules.filter(
    (r) => r.module === form.module && (!r.formId || r.formId === form.id),
  );

  const evalResult = evaluateConditionalRules(formRules, fields, values);

  // Ordered groups referenced by assignments
  const usedGroupIds = Array.from(new Set(assignments.map((a) => a.groupId)));
  const orderedGroups = usedGroupIds
    .map((gid) => groups.find((g) => g.id === gid))
    .filter((g): g is NonNullable<typeof g> => Boolean(g))
    .filter((g) => g.visible && !evalResult.groupHidden[g.id])
    .filter((g) => g.allowedRoles.includes(settings.activePreviewRole))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const effectiveTabGroupId = orderedGroups.some(
    (g) => g.id === activeTabGroupId,
  )
    ? activeTabGroupId
    : (orderedGroups[0]?.id ?? "");

  const handleFieldChange = (fieldKey: string, nextVal: FieldTypedValue) => {
    setValues((prev) => ({ ...prev, [fieldKey]: nextVal }));
    setErrors((prev) => {
      if (!prev[fieldKey]) return prev;
      const copy = { ...prev };
      delete copy[fieldKey];
      return copy;
    });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};

    for (const asg of assignments) {
      const def = fields.find((f) => f.id === asg.fieldId);
      if (!def || def.status !== "active") continue;
      const ruleState = evalResult.fieldStates[def.id];
      const perm = resolveFieldPermission(
        permissions,
        def.id,
        settings.activePreviewRole,
      );
      if (!perm.canRead || !perm.canWrite) continue;

      const effectiveHidden = ruleState?.hiddenOverride ?? (asg.hidden || def.hidden);
      const effectiveRequired = ruleState?.requiredOverride ?? asg.required;
      const effectiveDisabled =
        ruleState?.disabledOverride ?? (asg.disabled || def.disabled);

      const err = validateFieldValue(def, values[def.key], {
        effectiveHidden,
        effectiveRequired,
        effectiveDisabled,
        allRecords: records,
        currentRecordId,
        strictUnique: settings.strictUniqueValidation,
      });
      if (err) {
        nextErrors[def.key] = err;
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      pushToast({
        title: "Validation failed",
        description: `${Object.keys(nextErrors).length} field(s) need attention.`,
        variant: "error",
      });
      return;
    }

    if (onValidSubmit) {
      onValidSubmit(values);
    } else {
      pushToast({
        title: "Form validation passed",
        description: `All active fields on ${form.name} passed rules & constraints.`,
        variant: "success",
      });
    }
  };

  const gridClass =
    layoutMode === "three-column"
      ? "grid-cols-1 md:grid-cols-3"
      : layoutMode === "two-column"
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1";

  const spanClass = (width: FormFieldAssignment["width"]) => {
    if (layoutMode === "single" || width === "full") return "md:col-span-full";
    if (layoutMode === "three-column" && width === "half") return "md:col-span-2";
    return "";
  };

  const groupsToRender =
    layoutMode === "tabs"
      ? orderedGroups.filter((g) => g.id === effectiveTabGroupId)
      : orderedGroups;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {layoutMode === "tabs" && orderedGroups.length > 0 ? (
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-border-subtle pb-2">
          {orderedGroups.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveTabGroupId(g.id)}
              className={cn(
                "shrink-0 rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors",
                g.id === effectiveTabGroupId
                  ? "bg-[#1a63eb] text-white"
                  : "bg-bg-app text-text-secondary hover:bg-bg-subtle",
              )}
            >
              {g.name}
            </button>
          ))}
        </div>
      ) : null}

      {groupsToRender.map((group) => {
        const groupAssignments = assignments
          .filter((a) => a.groupId === group.id)
          .sort((a, b) => a.sortOrder - b.sortOrder);

        const isCollapsed = collapsedGroups[group.id] ?? group.collapsedByDefault;

        return (
          <div
            key={group.id}
            className="rounded-md border border-border-default bg-white"
          >
            <button
              type="button"
              onClick={() =>
                group.collapsible &&
                setCollapsedGroups((prev) => ({
                  ...prev,
                  [group.id]: !isCollapsed,
                }))
              }
              className="flex w-full items-center justify-between border-b border-border-subtle bg-bg-app/60 px-4 py-2.5 text-left"
            >
              <div>
                <p className="text-[13px] font-semibold text-text-primary">
                  {group.name}
                </p>
                <p className="text-[11.5px] text-text-muted">{group.description}</p>
              </div>
              {group.collapsible ? (
                isCollapsed ? (
                  <ChevronRight className="h-4 w-4 text-text-muted" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-text-muted" />
                )
              ) : null}
            </button>

            {!isCollapsed ? (
              <div className={cn("grid gap-4 p-4", gridClass)}>
                {groupAssignments.map((asg) => {
                  const def = fields.find((f) => f.id === asg.fieldId);
                  if (!def || def.status !== "active") return null;

                  const ruleState = evalResult.fieldStates[def.id];
                  const effectiveHidden =
                    ruleState?.hiddenOverride ?? (asg.hidden || def.hidden);
                  if (effectiveHidden) return null;

                  const perm = resolveFieldPermission(
                    permissions,
                    def.id,
                    settings.activePreviewRole,
                  );

                  const effectiveRequired =
                    ruleState?.requiredOverride ?? asg.required;
                  const effectiveDisabled =
                    ruleState?.disabledOverride ?? (asg.disabled || def.disabled);
                  const effectiveReadOnly = asg.readOnly || def.readOnly;

                  return (
                    <div
                      key={asg.id}
                      className={cn(
                        spanClass(asg.width),
                        asg.align === "center" && "text-center",
                        asg.align === "right" && "text-right",
                      )}
                    >
                      <FieldRenderer
                        field={def}
                        labelOverride={asg.overrideLabel}
                        value={
                          values[def.key] ??
                          ruleState?.defaultValueOverride ??
                          null
                        }
                        onChange={(v) => handleFieldChange(def.key, v)}
                        allValues={values}
                        required={effectiveRequired}
                        readOnly={effectiveReadOnly}
                        disabled={effectiveDisabled}
                        optionsOverride={ruleState?.optionsOverride}
                        permission={perm}
                        error={errors[def.key]}
                      />
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        );
      })}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] text-text-muted">
          <Sparkles className="h-3.5 w-3.5 text-[#1a63eb]" />
          Live validation, formulas, cascading options &amp; role permissions active
        </span>
        <Button type="submit" variant="primary">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
