import {
  Activity,
  CheckCircle2,
  FolderPlus,
  Layers,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Button,
  PageHeader,
  SearchInput,
  Select,
  StatCard,
  StatusBadge,
} from "../../../components/common";
import {
  FIELD_CATEGORIES,
  MODULES_REGISTRY,
  getFieldTypeMeta,
  getModuleMeta,
} from "../../../data/fieldTypeCatalog";
import { useFieldEngine } from "../../../hooks/useFieldEngine";
import { useUIContext } from "../../../hooks/useUIContext";
import type { FieldCategory, FieldStatus, ModuleKey } from "../../../types/customFields.types";

export function CustomFieldsDashboard() {
  const navigate = useNavigate();
  const { globalSearchQuery } = useUIContext();
  const { fields, forms, groups, records, restoreField } = useFieldEngine();

  const [localSearch, setLocalSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState<"all" | ModuleKey>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | FieldCategory>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | FieldStatus>("all");

  const nonDeleted = fields.filter((f) => f.status !== "deleted");
  const activeCount = fields.filter((f) => f.status === "active").length;
  const inactiveCount = fields.filter(
    (f) => f.status === "inactive" || f.status === "archived",
  ).length;
  const deletedFields = fields.filter((f) => f.status === "deleted");

  const q = (localSearch || globalSearchQuery).trim().toLowerCase();

  const filteredFields = useMemo(() => {
    return fields.filter((f) => {
      if (moduleFilter !== "all" && f.module !== moduleFilter) return false;
      if (categoryFilter !== "all" && f.category !== categoryFilter) return false;
      if (statusFilter !== "all" && f.status !== statusFilter) return false;
      if (!q) return true;
      return (
        f.label.toLowerCase().includes(q) ||
        f.key.toLowerCase().includes(q) ||
        f.type.toLowerCase().includes(q)
      );
    });
  }, [fields, moduleFilter, categoryFilter, statusFilter, q]);

  const usageStats = useMemo(() => {
    return nonDeleted
      .map((field) => {
        const formRefs = forms.filter((fm) =>
          fm.assignments.some((a) => a.fieldId === field.id),
        ).length;
        const valueRefs = records.filter(
          (r) => r.values[field.key] !== undefined && r.values[field.key] !== "",
        ).length;
        return { field, formRefs, valueRefs };
      })
      .sort((a, b) => b.formRefs + b.valueRefs - (a.formRefs + a.valueRefs));
  }, [nonDeleted, forms, records]);

  const unusedCount = usageStats.filter((u) => u.formRefs === 0).length;

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Custom Fields Engine Overview"
        description="Centralized schema registry, reusable forms, validation rules, and typed value storage across all Orgalith modules."
        actions={
          <>
            <Button
              variant="outline"
              leftIcon={<FolderPlus className="h-3.5 w-3.5" />}
              onClick={() => navigate("/groups")}
            >
              Quick create group
            </Button>
            <Button
              variant="primary"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => navigate("/fields/create")}
            >
              Quick create field
            </Button>
          </>
        }
      />

      <div className="space-y-6 p-6">
        {/* KPIs */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Custom Fields"
            value={nonDeleted.length}
            sublabel={`Across ${MODULES_REGISTRY.length} registered modules`}
            tone="blue"
            icon={<SlidersHorizontal className="h-4 w-4" />}
            onClick={() => navigate("/fields")}
          />
          <StatCard
            label="Active Fields"
            value={activeCount}
            sublabel={`${forms.length} dynamic forms configured`}
            tone="success"
            icon={<CheckCircle2 className="h-4 w-4" />}
            onClick={() => navigate("/fields?status=active")}
          />
          <StatCard
            label="Inactive & Unused"
            value={`${inactiveCount} / ${unusedCount}`}
            sublabel={`${groups.length} field groups organized`}
            tone="warning"
            icon={<Layers className="h-4 w-4" />}
            onClick={() => navigate("/fields?status=inactive")}
          />
          <StatCard
            label="Recently Deleted"
            value={deletedFields.length}
            sublabel="Recoverable with stored values intact"
            tone="danger"
            icon={<Trash2 className="h-4 w-4" />}
            onClick={() => navigate("/fields?status=deleted")}
          />
        </div>

        {/* Distribution Cards */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-md border border-border-default bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-[14px] font-semibold text-text-primary">
                  Fields by Module
                </h2>
                <p className="text-[11.5px] text-text-muted">
                  Central schema allocation across organization apps
                </p>
              </div>
              <Link
                to="/forms"
                className="text-[12px] font-medium text-[#1a63eb] hover:underline"
              >
                View forms →
              </Link>
            </div>
            <div className="space-y-2.5">
              {MODULES_REGISTRY.map((mod) => {
                const count = nonDeleted.filter((f) => f.module === mod.key).length;
                const pct = Math.round(
                  (count / Math.max(1, nonDeleted.length)) * 100,
                );
                return (
                  <div key={mod.key} className="space-y-1">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-medium text-text-primary">
                        {mod.label}
                      </span>
                      <span className="text-text-muted">
                        {count} field(s) ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-bg-subtle">
                      <div
                        className="h-full rounded-full bg-[#1a63eb]"
                        style={{ width: `${Math.max(pct, count > 0 ? 6 : 0)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-md border border-border-default bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-[14px] font-semibold text-text-primary">
                  Field Type Distribution &amp; Usage
                </h2>
                <p className="text-[11.5px] text-text-muted">
                  Breakdown by input category and highest-reused definitions
                </p>
              </div>
              <Link
                to="/values"
                className="text-[12px] font-medium text-[#1a63eb] hover:underline"
              >
                {records.length} stored records →
              </Link>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {FIELD_CATEGORIES.map((cat) => {
                const cnt = nonDeleted.filter((f) => f.category === cat.key).length;
                return (
                  <div
                    key={cat.key}
                    className="rounded-md border border-border-subtle bg-bg-app px-2.5 py-2"
                  >
                    <p className="truncate text-[11px] text-text-muted">
                      {cat.label.replace(" Fields", "")}
                    </p>
                    <p className="mt-0.5 text-[15px] font-semibold text-text-primary">
                      {cnt}
                    </p>
                  </div>
                );
              })}
            </div>

            <p className="mb-2 text-[11.5px] font-semibold text-text-muted uppercase">
              Top Reused Fields
            </p>
            <div className="divide-y divide-border-subtle rounded-md border border-border-subtle">
              {usageStats.slice(0, 4).map(({ field, formRefs, valueRefs }) => (
                <Link
                  key={field.id}
                  to={`/fields/${field.id}`}
                  className="flex items-center justify-between px-3 py-2 text-[12.5px] hover:bg-bg-app/60"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-text-primary">
                      {field.label}
                    </span>
                    <span className="ml-2 font-mono text-[11px] text-text-muted">
                      {field.key}
                    </span>
                  </div>
                  <span className="shrink-0 text-[11.5px] text-text-secondary">
                    {formRefs} forms · {valueRefs} values
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Filterable Recent Fields + Trash */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
          <div className="space-y-3 rounded-md border border-border-default bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-1.5 text-[14px] font-semibold text-text-primary">
                <Activity className="h-4 w-4 text-[#1a63eb]" />
                <span>Quick Field Explorer</span>
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <SearchInput
                  value={localSearch}
                  onChange={setLocalSearch}
                  placeholder="Search fields..."
                  className="w-44"
                />
                <Select
                  value={moduleFilter}
                  onChange={(e) =>
                    setModuleFilter(e.target.value as "all" | ModuleKey)
                  }
                  options={[
                    { label: "All modules", value: "all" },
                    ...MODULES_REGISTRY.map((m) => ({
                      label: m.label,
                      value: m.key,
                    })),
                  ]}
                  className="w-36"
                />
                <Select
                  value={categoryFilter}
                  onChange={(e) =>
                    setCategoryFilter(e.target.value as "all" | FieldCategory)
                  }
                  options={[
                    { label: "All types", value: "all" },
                    ...FIELD_CATEGORIES.map((c) => ({
                      label: c.label,
                      value: c.key,
                    })),
                  ]}
                  className="w-36"
                />
                <Select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as "all" | FieldStatus)
                  }
                  options={[
                    { label: "All statuses", value: "all" },
                    { label: "Active", value: "active" },
                    { label: "Inactive", value: "inactive" },
                    { label: "Deleted", value: "deleted" },
                  ]}
                  className="w-32"
                />
              </div>
            </div>

            <div className="divide-y divide-border-subtle">
              {filteredFields.slice(0, 7).map((f) => {
                const mod = getModuleMeta(f.module);
                const typeMeta = getFieldTypeMeta(f.type);
                return (
                  <Link
                    key={f.id}
                    to={`/fields/${f.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 hover:bg-bg-app/50"
                  >
                    <div>
                      <p className="text-[13px] font-medium text-text-primary">
                        {f.label}
                        <span className="ml-2 font-mono text-[11px] text-text-muted">
                          {f.key}
                        </span>
                      </p>
                      <p className="text-[11.5px] text-text-muted">
                        {mod.label} · {typeMeta.label} · Updated {f.updatedAt}
                      </p>
                    </div>
                    <StatusBadge status={f.status} />
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 rounded-md border border-border-default bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-text-primary">
                Recently Deleted Fields
              </h2>
              <Link
                to="/fields?status=deleted"
                className="text-[12px] font-medium text-[#1a63eb] hover:underline"
              >
                Manage
              </Link>
            </div>
            {deletedFields.length === 0 ? (
              <p className="py-6 text-center text-[12px] text-text-muted">
                No deleted fields in retention queue.
              </p>
            ) : (
              <div className="space-y-2.5">
                {deletedFields.map((df) => (
                  <div
                    key={df.id}
                    className="flex items-center justify-between gap-2 rounded-md border border-rose-200 bg-rose-50/40 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-medium text-text-primary">
                        {df.label}
                      </p>
                      <p className="text-[11px] text-text-muted">
                        {df.module.toUpperCase()} · Deleted {df.deletedAt}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<RotateCcw className="h-3 w-3" />}
                      onClick={() => restoreField(df.id)}
                    >
                      Restore
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
