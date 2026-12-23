import type {
  ConditionClause,
  ConditionalRule,
  CustomFieldDefinition,
  FieldTypedValue,
} from "../types/customFields.types";

function asComparableString(val: FieldTypedValue | undefined): string {
  if (val === null || val === undefined) return "";
  if (Array.isArray(val)) return val.join(", ");
  if (typeof val === "object") return `${val.start}..${val.end}`;
  return String(val);
}

export function evaluateClause(
  clause: ConditionClause,
  values: Record<string, FieldTypedValue>,
): boolean {
  const raw = values[clause.sourceFieldKey];
  const str = asComparableString(raw).trim();
  const target = clause.value.trim();

  switch (clause.operator) {
    case "equals":
      return str.toLowerCase() === target.toLowerCase();
    case "not_equals":
      return str.toLowerCase() !== target.toLowerCase();
    case "contains":
      return str.toLowerCase().includes(target.toLowerCase());
    case "greater_than": {
      const n1 = Number(str);
      const n2 = Number(target);
      return !Number.isNaN(n1) && !Number.isNaN(n2) && n1 > n2;
    }
    case "less_than": {
      const n1 = Number(str);
      const n2 = Number(target);
      return !Number.isNaN(n1) && !Number.isNaN(n2) && n1 < n2;
    }
    case "is_empty":
      return str.length === 0;
    case "is_not_empty":
      return str.length > 0;
  }
}

export interface EvaluatedFieldState {
  hiddenOverride?: boolean;
  requiredOverride?: boolean;
  disabledOverride?: boolean;
  defaultValueOverride?: string;
  optionsOverride?: string[];
  matchedRuleNames: string[];
}

export interface EvaluatedRulesResult {
  fieldStates: Record<string, EvaluatedFieldState>;
  groupHidden: Record<string, boolean>;
}

export function evaluateConditionalRules(
  rules: ConditionalRule[],
  fields: CustomFieldDefinition[],
  values: Record<string, FieldTypedValue>,
): EvaluatedRulesResult {
  const fieldStates: Record<string, EvaluatedFieldState> = {};
  const groupHidden: Record<string, boolean> = {};

  const ensureFieldState = (fieldId: string): EvaluatedFieldState => {
    if (!fieldStates[fieldId]) {
      fieldStates[fieldId] = { matchedRuleNames: [] };
    }
    return fieldStates[fieldId];
  };

  // Evaluate cascading dropdowns first
  for (const field of fields) {
    if (field.config.cascadingParentKey && field.config.cascadingOptionsMap) {
      const parentVal = asComparableString(values[field.config.cascadingParentKey]);
      const mapped = field.config.cascadingOptionsMap[parentVal];
      if (mapped) {
        ensureFieldState(field.id).optionsOverride = mapped;
      } else if (parentVal) {
        ensureFieldState(field.id).optionsOverride = [];
      }
    }
  }

  const sorted = [...rules]
    .filter((r) => r.enabled)
    .sort((a, b) => a.priority - b.priority);

  for (const rule of sorted) {
    if (rule.clauses.length === 0) continue;
    const matched =
      rule.logic === "AND"
        ? rule.clauses.every((c) => evaluateClause(c, values))
        : rule.clauses.some((c) => evaluateClause(c, values));

    if (rule.targetType === "group") {
      if (rule.action === "show") {
        groupHidden[rule.targetId] = !matched;
      } else if (rule.action === "hide") {
        groupHidden[rule.targetId] = matched;
      }
      continue;
    }

    const state = ensureFieldState(rule.targetId);

    switch (rule.action) {
      case "show":
        state.hiddenOverride = !matched;
        break;
      case "hide":
        state.hiddenOverride = matched;
        break;
      case "require":
        if (matched) state.requiredOverride = true;
        break;
      case "optional":
        if (matched) state.requiredOverride = false;
        break;
      case "enable":
        state.disabledOverride = !matched;
        break;
      case "disable":
        if (matched) state.disabledOverride = true;
        break;
      case "set_default":
        if (matched && rule.actionValue !== undefined) {
          state.defaultValueOverride = rule.actionValue;
        }
        break;
      case "filter_options":
        if (matched && rule.actionValue) {
          state.optionsOverride = rule.actionValue
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        }
        break;
    }

    if (matched) {
      state.matchedRuleNames.push(rule.name);
    }
  }

  return { fieldStates, groupHidden };
}

export function detectCircularDependency(
  existingRules: ConditionalRule[],
  fields: CustomFieldDefinition[],
  candidate: Pick<ConditionalRule, "id" | "clauses" | "targetId" | "targetType">,
): string | null {
  if (candidate.targetType !== "field") return null;
  const targetField = fields.find((f) => f.id === candidate.targetId);
  if (!targetField) return null;

  // Direct self-dependency
  if (candidate.clauses.some((c) => c.sourceFieldKey === targetField.key)) {
    return `Circular dependency: "${targetField.label}" cannot depend on itself.`;
  }

  // Directed graph: sourceKey -> targetKey
  const adjacency = new Map<string, Set<string>>();
  const allRules = [
    ...existingRules.filter((r) => r.id !== candidate.id && r.targetType === "field"),
  ];

  for (const rule of allRules) {
    const tf = fields.find((f) => f.id === rule.targetId);
    if (!tf) continue;
    for (const clause of rule.clauses) {
      if (!adjacency.has(clause.sourceFieldKey)) {
        adjacency.set(clause.sourceFieldKey, new Set());
      }
      adjacency.get(clause.sourceFieldKey)?.add(tf.key);
    }
  }

  for (const clause of candidate.clauses) {
    if (!adjacency.has(clause.sourceFieldKey)) {
      adjacency.set(clause.sourceFieldKey, new Set());
    }
    adjacency.get(clause.sourceFieldKey)?.add(targetField.key);
  }

  // BFS from targetField.key to see if it can reach any sourceFieldKey in candidate
  const visited = new Set<string>();
  const queue = [targetField.key];
  while (queue.length > 0) {
    const current = queue.shift() ?? "";
    if (visited.has(current)) continue;
    visited.add(current);
    for (const next of adjacency.get(current) ?? []) {
      if (candidate.clauses.some((c) => c.sourceFieldKey === next)) {
        return `Circular dependency detected involving "${targetField.key}" and "${next}".`;
      }
      queue.push(next);
    }
  }

  return null;
}
