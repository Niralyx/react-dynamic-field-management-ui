import { Copy, Eye, FileSpreadsheet, Plus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
import type { FormDefinition, ModuleKey } from "../../../types/customFields.types";
import { slugifyKey } from "../../../utils/helpers";
import { DynamicFormRenderer } from "../renderers/DynamicFormRenderer";

export function FormAssignments() {
  const navigate = useNavigate();
  const { forms, fields, createForm, cloneForm } = useFieldEngine();

  const [moduleFilter, setModuleFilter] = useState<"all" | ModuleKey>("all");
  const [previewForm, setPreviewForm] = useState<FormDefinition | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [formName, setFormName] = useState("");
  const [formModule, setFormModule] = useState<ModuleKey>("recruitment");
  const [formKind, setFormKind] = useState<"create" | "edit" | "profile">("create");
  const [formDesc, setFormDesc] = useState("");

  const visibleForms = forms.filter(
    (f) => moduleFilter === "all" || f.module === moduleFilter,
  );

  const handleCreate = () => {
    if (!formName.trim()) return;
    createForm({
      module: formModule,
      entityType: getModuleMeta(formModule).entityLabel.toLowerCase(),
      name: formName.trim(),
      code: slugifyKey(`${formModule}_${formName}`),
      formKind,
      description: formDesc.trim() || "Custom form configuration",
      layoutMode: "two-column",
      status: "published",
      groupIds: [],
      assignments: [],
    });
    setFormName("");
    setFormDesc("");
    setCreateOpen(false);
  };

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Module & Form Registry"
        description="Reuse centralized fields across multiple Create, Edit, and Profile forms with independent per-form overrides."
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={() => setCreateOpen(true)}
          >
            Register form
          </Button>
        }
      />

      <div className="space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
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
            {visibleForms.length} registered form(s)
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleForms.map((form) => {
            const mod = getModuleMeta(form.module);
            return (
              <div
                key={form.id}
                className="flex flex-col justify-between rounded-md border border-border-default bg-white p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10.5px] font-medium ${mod.badgeTone}`}
                      >
                        {mod.label}
                      </span>
                      <span className="rounded bg-bg-subtle px-1.5 py-0.5 text-[10.5px] capitalize text-text-secondary">
                        {form.formKind}
                      </span>
                    </div>
                    <StatusBadge status={form.status} />
                  </div>

                  <h3 className="mt-2.5 flex items-center gap-1.5 text-[14.5px] font-semibold text-text-primary">
                    <FileSpreadsheet className="h-4 w-4 text-[#1a63eb]" />
                    <span>{form.name}</span>
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-text-muted">
                    {form.code} · v{form.version} · {form.layoutMode}
                  </p>
                  <p className="mt-2 text-[12px] text-text-secondary">
                    {form.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {form.assignments.slice(0, 5).map((asg) => {
                      const fld = fields.find((f) => f.id === asg.fieldId);
                      if (!fld) return null;
                      return (
                        <span
                          key={asg.id}
                          className="rounded border border-border-subtle bg-bg-app px-1.5 py-0.5 text-[10.5px] text-text-secondary"
                        >
                          {asg.overrideLabel || fld.label}
                          {asg.readOnly ? " (RO)" : asg.required ? " *" : ""}
                        </span>
                      );
                    })}
                    {form.assignments.length > 5 ? (
                      <span className="px-1 text-[10.5px] text-text-muted">
                        +{form.assignments.length - 5} more
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Eye className="h-3.5 w-3.5" />}
                    onClick={() => setPreviewForm(form)}
                  >
                    Preview form
                  </Button>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<Copy className="h-3.5 w-3.5" />}
                      onClick={() => cloneForm(form.id, `${form.name} Copy`)}
                    >
                      Clone
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate("/form-builder")}
                    >
                      Open builder
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal
        open={Boolean(previewForm)}
        onClose={() => setPreviewForm(null)}
        title={previewForm ? `Form Preview — ${previewForm.name}` : "Preview"}
        subtitle="Renders centralized definitions with form-specific required, read-only, and conditional overrides."
        maxWidthClass="max-w-3xl"
      >
        {previewForm ? (
          <div className="max-h-[70vh] overflow-y-auto pr-1">
            <DynamicFormRenderer form={previewForm} />
          </div>
        ) : null}
      </Modal>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Register New Form"
        subtitle="Create a form entry under any Orgalith module."
        footer={
          <>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCreate}>
              Create form
            </Button>
          </>
        }
      >
        <div className="space-y-3.5">
          <Input
            label="Form Name *"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            placeholder="e.g. Candidate Interview Feedback"
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Module"
              value={formModule}
              onChange={(e) => setFormModule(e.target.value as ModuleKey)}
              options={MODULES_REGISTRY.map((m) => ({
                label: m.label,
                value: m.key,
              }))}
            />
            <Select
              label="Form Context"
              value={formKind}
              onChange={(e) =>
                setFormKind(e.target.value as "create" | "edit" | "profile")
              }
              options={[
                { label: "Create", value: "create" },
                { label: "Edit", value: "edit" },
                { label: "Profile / Detail", value: "profile" },
              ]}
            />
          </div>
          <Input
            label="Description"
            value={formDesc}
            onChange={(e) => setFormDesc(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
}
