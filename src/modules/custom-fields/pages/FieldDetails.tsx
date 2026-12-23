import {
  ArrowLeft,
  Copy,
  Database,
  FileSpreadsheet,
  GitBranch,
  Pencil,
  Power,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Button,
  ConfirmationDialog,
  EmptyState,
  PageHeader,
  StatusBadge,
} from "../../../components/common";
import { getFieldTypeMeta, getModuleMeta } from "../../../data/fieldTypeCatalog";
import { useFieldEngine } from "../../../hooks/useFieldEngine";

export function FieldDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    fields,
    groups,
    forms,
    rules,
    records,
    setFieldStatus,
    duplicateField,
    softDeleteField,
    restoreField,
  } = useFieldEngine();

  const [confirmDelete, setConfirmDelete] = useState(false);

  const field = fields.find((f) => f.id === id);
  if (!field) {
    return (
      <div className="p-6">
        <EmptyState
          title="Custom field not found"
          description="It may have been permanently purged."
          action={
            <Link to="/fields">
              <Button variant="outline">Back to All Fields</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const mod = getModuleMeta(field.module);
  const typeMeta = getFieldTypeMeta(field.type);
  const group = groups.find((g) => g.id === field.groupId);
  const assignedForms = forms.filter((fm) =>
    fm.assignments.some((a) => a.fieldId === field.id),
  );
  const relatedRules = rules.filter(
    (r) =>
      r.targetId === field.id ||
      r.clauses.some((c) => c.sourceFieldKey === field.key),
  );
  const storedRecords = records.filter(
    (r) => r.values[field.key] !== undefined && r.values[field.key] !== "",
  );

  return (
    <div className="flex flex-col">
      <PageHeader
        title={field.label}
        description={`${mod.label} · ${typeMeta.label} · Key: ${field.key}`}
        backLink={
          <Link
            to="/fields"
            className="inline-flex items-center gap-1 text-[12px] font-medium text-text-muted hover:text-text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to All Fields</span>
          </Link>
        }
        actions={
          field.status === "deleted" ? (
            <Button
              variant="primary"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={() => restoreField(field.id)}
            >
              Restore field
            </Button>
          ) : (
            <>
              <Button
                variant="outline"
                leftIcon={<Copy className="h-3.5 w-3.5" />}
                onClick={() => {
                  const copy = duplicateField(field.id);
                  if (copy) navigate(`/fields/${copy.id}`);
                }}
              >
                Duplicate
              </Button>
              <Button
                variant="outline"
                leftIcon={<Power className="h-3.5 w-3.5" />}
                onClick={() =>
                  setFieldStatus(
                    field.id,
                    field.status === "active" ? "inactive" : "active",
                  )
                }
              >
                {field.status === "active" ? "Deactivate" : "Activate"}
              </Button>
              <Button
                variant="outline"
                className="text-rose-600 hover:bg-rose-50"
                leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                onClick={() => setConfirmDelete(true)}
              >
                Delete
              </Button>
              <Button
                variant="primary"
                leftIcon={<Pencil className="h-3.5 w-3.5" />}
                onClick={() => navigate(`/fields/${field.id}/edit`)}
              >
                Edit field
              </Button>
            </>
          )
        }
      />

      <div className="grid grid-cols-1 gap-5 p-6 lg:grid-cols-2">
        <div className="rounded-md border border-border-default bg-white p-5">
          <div className="mb-4 flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="text-[14px] font-semibold text-text-primary">
              Definition &amp; Metadata
            </h2>
            <StatusBadge status={field.status} />
          </div>
          <dl className="space-y-2.5 text-[13px]">
            <div className="flex justify-between border-b border-border-subtle pb-2">
              <dt className="text-text-muted">System Key</dt>
              <dd className="font-mono font-medium text-text-primary">
                {field.key}
              </dd>
            </div>
            <div className="flex justify-between border-b border-border-subtle pb-2">
              <dt className="text-text-muted">Field Type</dt>
              <dd className="font-medium text-text-primary">{typeMeta.label}</dd>
            </div>
            <div className="flex justify-between border-b border-border-subtle pb-2">
              <dt className="text-text-muted">Primary Module</dt>
              <dd className="font-medium text-text-primary">{mod.label}</dd>
            </div>
            <div className="flex justify-between border-b border-border-subtle pb-2">
              <dt className="text-text-muted">Field Group</dt>
              <dd className="font-medium text-text-primary">
                {group?.name ?? "—"}
              </dd>
            </div>
            <div className="flex justify-between border-b border-border-subtle pb-2">
              <dt className="text-text-muted">Flags</dt>
              <dd className="font-medium text-text-primary">
                {[
                  field.required && "Required",
                  field.unique && "Unique",
                  field.readOnly && "Read-only",
                  field.hidden && "Hidden",
                ]
                  .filter(Boolean)
                  .join(", ") || "Standard"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-text-muted">Updated</dt>
              <dd className="font-medium text-text-primary">
                {field.updatedAt} by {field.createdBy}
              </dd>
            </div>
          </dl>
        </div>

        <div className="space-y-4">
          <div className="rounded-md border border-border-default bg-white p-5">
            <h2 className="mb-3 flex items-center gap-1.5 text-[14px] font-semibold text-text-primary">
              <FileSpreadsheet className="h-4 w-4 text-[#1a63eb]" />
              <span>Reused Across Forms ({assignedForms.length})</span>
            </h2>
            {assignedForms.length === 0 ? (
              <p className="text-[12.5px] text-text-muted">
                Not currently assigned to any form. Assign it in Forms &amp; Assignments.
              </p>
            ) : (
              <div className="space-y-2">
                {assignedForms.map((fm) => {
                  const asg = fm.assignments.find((a) => a.fieldId === field.id);
                  return (
                    <Link
                      key={fm.id}
                      to="/form-builder"
                      className="flex items-center justify-between rounded-md border border-border-subtle bg-bg-app/60 px-3 py-2 text-[12.5px] hover:border-border-strong"
                    >
                      <div>
                        <p className="font-medium text-text-primary">{fm.name}</p>
                        <p className="text-[11px] text-text-muted">
                          {asg?.overrideLabel
                            ? `Label override: "${asg.overrideLabel}"`
                            : "Inherits global label"}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {asg?.required ? (
                          <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10.5px] font-medium text-rose-700">
                            Required
                          </span>
                        ) : null}
                        {asg?.readOnly ? (
                          <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10.5px] font-medium text-zinc-700">
                            Read-only
                          </span>
                        ) : null}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-md border border-border-default bg-white p-4">
              <p className="flex items-center gap-1.5 text-[12px] font-medium text-text-muted">
                <GitBranch className="h-3.5 w-3.5" />
                <span>Conditional Rules</span>
              </p>
              <p className="mt-1 text-[20px] font-semibold text-text-primary">
                {relatedRules.length}
              </p>
            </div>
            <div className="rounded-md border border-border-default bg-white p-4">
              <p className="flex items-center gap-1.5 text-[12px] font-medium text-text-muted">
                <Database className="h-3.5 w-3.5" />
                <span>Stored Record Values</span>
              </p>
              <p className="mt-1 text-[20px] font-semibold text-text-primary">
                {storedRecords.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <ConfirmationDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => softDeleteField(field.id)}
        title="Delete custom field?"
        description={`"${field.label}" is assigned to ${assignedForms.length} form(s) and has ${storedRecords.length} stored record value(s). Soft delete preserves existing values safely.`}
        confirmLabel="Soft delete"
      />
    </div>
  );
}
