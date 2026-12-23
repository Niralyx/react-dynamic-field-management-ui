import { GitBranch, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  Button,
  Input,
  Modal,
  PageHeader,
  Select,
  StatusBadge,
} from "../../../components/common";
import { MODULES_REGISTRY, getModuleMeta } from "../../../data/fieldTypeCatalog";
import { useFieldEngine } from "../../../hooks/useFieldEngine";
import type {
  ConditionOperator,
  ConditionalActionType,
  ModuleKey,
} from "../../../types/customFields.types";

export function ConditionalRules() {
  const {
    rules,
    fields,
    groups,
    createRule,
    toggleRuleEnabled,
    deleteRule,
  } = useFieldEngine();

  const [moduleFilter, setModuleFilter] = useState<"all" | ModuleKey>("all");
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState("");
  const [modKey, setModKey] = useState<ModuleKey>("hrm");
  const [logic, setLogic] = useState<"AND" | "OR">("AND");
  const [sourceFieldKey, setSourceFieldKey] = useState("employment_type");
  const [operator, setOperator] = useState<ConditionOperator>("equals");
  const [matchValue, setMatchValue] = useState("Contract");
  const [targetType, setTargetType] = useState<"field" | "group">("field");
  const [targetId, setTargetId] = useState("fld-contract-end");
  const [action, setAction] = useState<ConditionalActionType>("require");
  const [priority, setPriority] = useState("5");
  const [ruleError, setRuleError] = useState<string | null>(null);

  const visibleRules = [...rules]
    .filter((r) => moduleFilter === "all" || r.module === moduleFilter)
    .sort((a, b) => a.priority - b.priority);

  const handleCreate = () => {
    if (!name.trim()) return;
    const res = createRule({
      name: name.trim(),
      module: modKey,
      logic,
      clauses: [
        {
          id: `cl-${Date.now()}`,
          sourceFieldKey,
          operator,
          value: matchValue,
        },
      ],
      targetType,
      targetId,
      targetFieldKey:
        targetType === "field"
          ? fields.find((f) => f.id === targetId)?.key
          : undefined,
      action,
      priority: Number(priority) || 1,
      enabled: true,
    });
    if (!res.ok) {
      setRuleError(res.error ?? "Circular dependency detected.");
      return;
    }
    setRuleError(null);
    setName("");
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Conditional Logic & Dependencies"
        description="Dynamically show/hide, require/make optional, enable/disable, or filter cascading dropdowns with cycle protection."
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={() => {
              setRuleError(null);
              setModalOpen(true);
            }}
          >
            Add conditional rule
          </Button>
        }
      />

      <div className="space-y-4 p-6">
        <div className="flex items-center justify-between">
          <Select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value as "all" | ModuleKey)}
            options={[
              { label: "All modules", value: "all" },
              ...MODULES_REGISTRY.map((m) => ({ label: m.label, value: m.key })),
            ]}
            className="w-48"
          />
          <span className="text-[12px] text-text-muted">
            {visibleRules.filter((r) => r.enabled).length} active rule(s)
          </span>
        </div>

        <div className="divide-y divide-border-subtle rounded-md border border-border-default bg-white">
          {visibleRules.map((rule) => {
            const mod = getModuleMeta(rule.module);
            const targetLabel =
              rule.targetType === "group"
                ? groups.find((g) => g.id === rule.targetId)?.name ?? rule.targetId
                : fields.find((f) => f.id === rule.targetId)?.label ?? rule.targetId;

            return (
              <div
                key={rule.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <GitBranch className="h-3.5 w-3.5 text-[#1a63eb]" />
                    <span className="text-[13.5px] font-semibold text-text-primary">
                      {rule.name}
                    </span>
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[10.5px] font-medium ${mod.badgeTone}`}
                    >
                      {mod.label}
                    </span>
                    <span className="rounded bg-bg-subtle px-1.5 py-0.5 text-[10.5px] text-text-muted">
                      Priority #{rule.priority} · {rule.logic}
                    </span>
                    <StatusBadge status={rule.enabled ? "active" : "inactive"} />
                  </div>

                  <p className="text-[12px] text-text-secondary">
                    IF{" "}
                    {rule.clauses
                      .map(
                        (c) =>
                          `${c.sourceFieldKey} ${c.operator.replace("_", " ")} "${c.value}"`,
                      )
                      .join(` ${rule.logic} `)}{" "}
                    →{" "}
                    <strong className="uppercase text-[#1a63eb]">
                      {rule.action}
                    </strong>{" "}
                    <strong>{targetLabel}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleRuleEnabled(rule.id)}
                    className="rounded-md border border-border-default px-2.5 py-1 text-[11.5px] font-medium text-text-secondary hover:bg-bg-subtle"
                  >
                    {rule.enabled ? "Disable" : "Enable"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteRule(rule.id)}
                    aria-label={`Delete ${rule.name}`}
                    className="rounded-md p-1.5 text-text-muted hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Conditional Logic Rule"
        subtitle="Circular dependencies are automatically blocked before saving."
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCreate}>
              Create rule
            </Button>
          </>
        }
      >
        <div className="space-y-3.5">
          {ruleError ? (
            <div className="rounded-md border border-rose-200 bg-rose-50 p-3 text-[12px] font-medium text-rose-700">
              {ruleError}
            </div>
          ) : null}

          <Input
            label="Rule Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Require Contract End Date for Contractors"
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Module"
              value={modKey}
              onChange={(e) => setModKey(e.target.value as ModuleKey)}
              options={MODULES_REGISTRY.map((m) => ({
                label: m.label,
                value: m.key,
              }))}
            />
            <Select
              label="Condition Combinator"
              value={logic}
              onChange={(e) => setLogic(e.target.value as "AND" | "OR")}
              options={[
                { label: "AND (All clauses match)", value: "AND" },
                { label: "OR (Any clause matches)", value: "OR" },
              ]}
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Select
              label="When Field"
              value={sourceFieldKey}
              onChange={(e) => setSourceFieldKey(e.target.value)}
              options={fields
                .filter((f) => f.status !== "deleted")
                .map((f) => ({ label: f.label, value: f.key }))}
            />
            <Select
              label="Operator"
              value={operator}
              onChange={(e) => setOperator(e.target.value as ConditionOperator)}
              options={[
                { label: "Equals", value: "equals" },
                { label: "Not equals", value: "not_equals" },
                { label: "Contains", value: "contains" },
                { label: "Greater than", value: "greater_than" },
                { label: "Less than", value: "less_than" },
                { label: "Is empty", value: "is_empty" },
                { label: "Is not empty", value: "is_not_empty" },
              ]}
            />
            <Input
              label="Value"
              value={matchValue}
              onChange={(e) => setMatchValue(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Select
              label="Action"
              value={action}
              onChange={(e) => setAction(e.target.value as ConditionalActionType)}
              options={[
                { label: "Show", value: "show" },
                { label: "Hide", value: "hide" },
                { label: "Make Required", value: "require" },
                { label: "Make Optional", value: "optional" },
                { label: "Enable", value: "enable" },
                { label: "Disable", value: "disable" },
              ]}
            />
            <Select
              label="Target Type"
              value={targetType}
              onChange={(e) => {
                const tt = e.target.value as "field" | "group";
                setTargetType(tt);
                setTargetId(
                  tt === "field" ? (fields[0]?.id ?? "") : (groups[0]?.id ?? ""),
                );
              }}
              options={[
                { label: "Field", value: "field" },
                { label: "Field Group", value: "group" },
              ]}
            />
            <Select
              label="Target"
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              options={
                targetType === "field"
                  ? fields
                      .filter((f) => f.status !== "deleted")
                      .map((f) => ({ label: f.label, value: f.id }))
                  : groups.map((g) => ({ label: g.name, value: g.id }))
              }
            />
          </div>

          <Input
            label="Priority"
            type="number"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
}
