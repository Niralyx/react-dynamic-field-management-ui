import { Download, History } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Button,
  EmptyState,
  Modal,
  PageHeader,
  SearchInput,
  Select,
  StatusBadge,
} from "../../../components/common";
import { Tabs } from "../../../components/ui/Tabs/Tabs";
import { useFieldEngine } from "../../../hooks/useFieldEngine";
import { useUIContext } from "../../../hooks/useUIContext";
import type { AuditLogEntry } from "../../../types/customFields.types";

function exportAuditCsv(rows: AuditLogEntry[]) {
  const headers = ["Timestamp", "Actor", "Category", "Action", "Target", "Previous", "New", "Result"];
  const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const csv = [
    headers.join(","),
    ...rows.map((r) =>
      [
        esc(r.timestamp),
        esc(r.actor),
        esc(r.category),
        esc(r.action),
        esc(r.target),
        esc(r.previousValue ?? "—"),
        esc(r.newValue ?? "—"),
        esc(r.result),
      ].join(","),
    ),
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "orgalith-custom-fields-audit.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export function AuditHistory() {
  const { globalSearchQuery } = useUIContext();
  const { auditLogs, pushToast } = useFieldEngine();

  const [categoryTab, setCategoryTab] = useState<
    "all" | AuditLogEntry["category"]
  >("all");
  const [actorFilter, setActorFilter] = useState("all");
  const [localSearch, setLocalSearch] = useState("");
  const [inspected, setInspected] = useState<AuditLogEntry | null>(null);

  const actors = useMemo(
    () => Array.from(new Set(auditLogs.map((l) => l.actor))).sort(),
    [auditLogs],
  );
  const q = (localSearch || globalSearchQuery).trim().toLowerCase();

  const filtered = useMemo(() => {
    return auditLogs.filter((log) => {
      if (categoryTab !== "all" && log.category !== categoryTab) return false;
      if (actorFilter !== "all" && log.actor !== actorFilter) return false;
      if (!q) return true;
      return (
        log.actor.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.target.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, categoryTab, actorFilter, q]);

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Schema & Value Audit History"
        description="Track every field creation, label update, deletion, permission tweak, form publish, and value mutation."
        actions={
          <Button
            variant="outline"
            leftIcon={<Download className="h-3.5 w-3.5" />}
            onClick={() => {
              exportAuditCsv(filtered);
              pushToast({
                title: "Audit log exported",
                description: `Downloaded ${filtered.length} audit entries.`,
                variant: "info",
              });
            }}
          >
            Export CSV
          </Button>
        }
      />

      <div className="space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs
            activeId={categoryTab}
            onChange={setCategoryTab}
            items={[
              { id: "all", label: "All", count: auditLogs.length },
              { id: "field", label: "Fields" },
              { id: "group", label: "Groups" },
              { id: "form", label: "Forms" },
              { id: "rule", label: "Rules" },
              { id: "permission", label: "Permissions" },
              { id: "value", label: "Values" },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={localSearch}
              onChange={setLocalSearch}
              placeholder="Search audit events..."
              className="w-52"
            />
            <Select
              value={actorFilter}
              onChange={(e) => setActorFilter(e.target.value)}
              options={[
                { label: "All actors", value: "all" },
                ...actors.map((a) => ({ label: a, value: a })),
              ]}
              className="w-36"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<History className="h-5 w-5" />}
            title="No matching audit entries"
            description="Adjust filters to view historical schema changes."
          />
        ) : (
          <div className="divide-y divide-border-subtle rounded-md border border-border-default bg-white">
            {filtered.map((log) => (
              <div
                key={log.id}
                onClick={() => setInspected(log)}
                className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-bg-app/50"
              >
                <div>
                  <p className="text-[13px] text-text-primary">
                    <span className="font-semibold">{log.actor}</span>{" "}
                    <span className="text-text-secondary">
                      {log.action.toLowerCase()}
                    </span>{" "}
                    <span className="font-medium">{log.target}</span>
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-text-muted">
                    {log.timestamp} ·{" "}
                    <span className="capitalize">{log.category}</span>
                    {log.previousValue || log.newValue
                      ? ` · ${log.previousValue ?? "—"} → ${log.newValue ?? "—"}`
                      : ""}
                  </p>
                </div>
                <StatusBadge status={log.result} />
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(inspected)}
        onClose={() => setInspected(null)}
        title="Audit Event Snapshot"
        subtitle={inspected ? `ID: ${inspected.id}` : undefined}
        footer={
          <Button variant="outline" onClick={() => setInspected(null)}>
            Close
          </Button>
        }
      >
        {inspected ? (
          <div className="space-y-3 text-[13px]">
            <div className="flex items-center justify-between rounded border border-border-default bg-bg-app p-3">
              <div>
                <p className="font-semibold">{inspected.action}</p>
                <p className="text-[11.5px] text-text-muted">
                  {inspected.actor} · {inspected.timestamp}
                </p>
              </div>
              <StatusBadge status={inspected.result} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded border border-border-default bg-bg-app p-3">
                <p className="text-[11px] font-semibold uppercase text-text-muted">
                  Previous Value
                </p>
                <p className="mt-1 font-mono text-[12px]">
                  {inspected.previousValue ?? "—"}
                </p>
              </div>
              <div className="rounded border border-emerald-200 bg-emerald-50/50 p-3">
                <p className="text-[11px] font-semibold uppercase text-emerald-700">
                  New Value
                </p>
                <p className="mt-1 font-mono text-[12px]">
                  {inspected.newValue ?? "—"}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
