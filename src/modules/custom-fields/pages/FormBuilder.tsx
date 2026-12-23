import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  History,
  Laptop,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useState } from "react";
import {
  Button,
  Modal,
  PageHeader,
  SearchInput,
  Select,
  StatusBadge,
} from "../../../components/common";
import { useFieldEngine } from "../../../hooks/useFieldEngine";
import type {
  FieldWidth,
  FormFieldAssignment,
  FormLayoutMode,
} from "../../../types/customFields.types";
import { cn } from "../../../utils/helpers";
import { DynamicFormRenderer } from "../renderers/DynamicFormRenderer";

export function FormBuilder() {
  const {
    forms,
    fields,
    groups,
    saveFormAssignments,
    rollbackFormVersion,
    pushToast,
  } = useFieldEngine();

  const [selectedFormId, setSelectedFormId] = useState(forms[0]?.id ?? "");
  const activeForm = forms.find((f) => f.id === selectedFormId) ?? forms[0];

  const [draftAssignments, setDraftAssignments] = useState<FormFieldAssignment[]>(
    () => activeForm?.draftAssignments ?? activeForm?.assignments ?? [],
  );
  const [layoutMode, setLayoutMode] = useState<FormLayoutMode>(
    () => activeForm?.layoutMode ?? "two-column",
  );
  const [selectedAsgId, setSelectedAsgId] = useState<string>(
    () => (activeForm?.assignments[0]?.id ?? ""),
  );
  const [librarySearch, setLibrarySearch] = useState("");
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  if (!activeForm) return null;

  const handleSelectForm = (formId: string) => {
    setSelectedFormId(formId);
    const next = forms.find((f) => f.id === formId);
    if (next) {
      const nextAsg = next.draftAssignments ?? next.assignments;
      setDraftAssignments(nextAsg);
      setLayoutMode(next.layoutMode);
      setSelectedAsgId(nextAsg[0]?.id ?? "");
    }
  };

  const activeFields = fields.filter((f) => f.status === "active");
  const filteredLibrary = activeFields.filter(
    (f) =>
      !librarySearch.trim() ||
      f.label.toLowerCase().includes(librarySearch.toLowerCase()) ||
      f.key.toLowerCase().includes(librarySearch.toLowerCase()),
  );

  const selectedAsg =
    draftAssignments.find((a) => a.id === selectedAsgId) ?? draftAssignments[0];

  const addFieldToForm = (fieldId: string) => {
    if (draftAssignments.some((a) => a.fieldId === fieldId)) {
      pushToast({
        title: "Already on form",
        description: "This field is already placed on the canvas.",
        variant: "info",
      });
      return;
    }
    const def = fields.find((f) => f.id === fieldId);
    if (!def) return;
    const newAsg: FormFieldAssignment = {
      id: `asg-${Date.now()}`,
      fieldId: def.id,
      groupId: def.groupId || activeForm.groupIds[0] || groups[0]?.id || "",
      sortOrder: draftAssignments.length + 1,
      width: layoutMode === "single" ? "full" : "half",
      align: "left",
      required: def.required,
      hidden: def.hidden,
      readOnly: def.readOnly,
      disabled: def.disabled,
      showInProfile: true,
      showInList: false,
    };
    setDraftAssignments((prev) => [...prev, newAsg]);
    setSelectedAsgId(newAsg.id);
  };

  const updateAsg = (asgId: string, patch: Partial<FormFieldAssignment>) => {
    setDraftAssignments((prev) =>
      prev.map((a) => (a.id === asgId ? { ...a, ...patch } : a)),
    );
  };

  const moveAsg = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= draftAssignments.length) return;
    const copy = [...draftAssignments];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setDraftAssignments(copy.map((a, i) => ({ ...a, sortOrder: i + 1 })));
  };

  const handleDropOnRow = (targetIndex: number) => {
    if (!draggedId) return;
    const fromIndex = draftAssignments.findIndex((a) => a.id === draggedId);
    if (fromIndex < 0 || fromIndex === targetIndex) return;
    const copy = [...draftAssignments];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(targetIndex, 0, moved);
    setDraftAssignments(copy.map((a, i) => ({ ...a, sortOrder: i + 1 })));
    setDraggedId(null);
  };

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Dynamic Form Builder"
        description="Drag-and-drop fields, configure multi-column or tabbed layouts, override per-form rules, and preview live across viewports."
        actions={
          <>
            <Select
              value={activeForm.id}
              onChange={(e) => handleSelectForm(e.target.value)}
              options={forms.map((f) => ({
                label: `${f.module.toUpperCase()} · ${f.name}`,
                value: f.id,
              }))}
              className="w-56"
            />
            <Button
              variant="outline"
              leftIcon={<History className="h-3.5 w-3.5" />}
              onClick={() => setHistoryOpen(true)}
            >
              Versions (v{activeForm.version})
            </Button>
            <Button
              variant="outline"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={() => {
                setDraftAssignments(activeForm.assignments);
                setLayoutMode(activeForm.layoutMode);
                pushToast({
                  title: "Unsaved changes discarded",
                  description: `Reset layout to published v${activeForm.version}.`,
                  variant: "info",
                });
              }}
            >
              Reset
            </Button>
            <Button
              variant="outline"
              leftIcon={<Save className="h-3.5 w-3.5" />}
              onClick={() =>
                saveFormAssignments(
                  activeForm.id,
                  draftAssignments,
                  layoutMode,
                  false,
                )
              }
            >
              Save draft
            </Button>
            <Button
              variant="primary"
              leftIcon={<UploadCloud className="h-3.5 w-3.5" />}
              onClick={() =>
                saveFormAssignments(
                  activeForm.id,
                  draftAssignments,
                  layoutMode,
                  true,
                )
              }
            >
              Publish v{activeForm.version + 1}
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 p-5 xl:grid-cols-[260px_1fr_300px]">
        {/* Field Library Palette */}
        <aside className="flex flex-col gap-3 rounded-md border border-border-default bg-bg-app/50 p-3">
          <div>
            <p className="text-[13px] font-semibold text-text-primary">
              Field Library
            </p>
            <p className="text-[11px] text-text-muted">
              Click + to reuse any field on this form
            </p>
          </div>
          <SearchInput
            value={librarySearch}
            onChange={setLibrarySearch}
            placeholder="Filter library..."
          />
          <div className="max-h-[460px] space-y-1.5 overflow-y-auto pr-0.5">
            {filteredLibrary.map((fld) => {
              const placed = draftAssignments.some((a) => a.fieldId === fld.id);
              return (
                <div
                  key={fld.id}
                  className="flex items-center justify-between gap-2 rounded-md border border-border-default bg-white px-2.5 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-medium text-text-primary">
                      {fld.label}
                    </p>
                    <p className="truncate font-mono text-[10.5px] text-text-muted">
                      {fld.module.toUpperCase()} · {fld.type}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={placed}
                    onClick={() => addFieldToForm(fld.id)}
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-border-default bg-bg-app text-text-primary hover:bg-[#1a63eb] hover:text-white disabled:opacity-40"
                    title={placed ? "Already added" : "Add to form"}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Center Canvas + Live Responsive Preview */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border-default bg-white px-4 py-2.5">
            <div className="flex items-center gap-2">
              <StatusBadge status={activeForm.status} />
              <span className="text-[12px] font-medium text-text-secondary">
                {draftAssignments.length} fields placed
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={layoutMode}
                onChange={(e) => setLayoutMode(e.target.value as FormLayoutMode)}
                options={[
                  { label: "Single Column", value: "single" },
                  { label: "Two Columns", value: "two-column" },
                  { label: "Three Columns", value: "three-column" },
                  { label: "Tabbed Sections", value: "tabs" },
                ]}
                className="w-36"
              />
              <div className="flex items-center rounded-md border border-border-default bg-bg-app p-0.5">
                {[
                  { id: "desktop" as const, icon: Laptop, label: "Desktop" },
                  { id: "tablet" as const, icon: Tablet, label: "Tablet" },
                  { id: "mobile" as const, icon: Smartphone, label: "Mobile" },
                ].map((vp) => {
                  const Icon = vp.icon;
                  return (
                    <button
                      key={vp.id}
                      type="button"
                      onClick={() => setDevice(vp.id)}
                      title={vp.label}
                      className={cn(
                        "rounded p-1.5",
                        device === vp.id
                          ? "bg-white text-[#1a63eb] shadow-sm"
                          : "text-text-muted hover:text-text-primary",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Drag-and-drop Field Order List */}
          <div className="rounded-md border border-border-default bg-white p-3">
            <p className="mb-2 text-[12px] font-semibold text-text-primary">
              Form Canvas Layout Order (Drag or use arrows to reorder)
            </p>
            <div className="space-y-1.5">
              {draftAssignments.map((asg, index) => {
                const def = fields.find((f) => f.id === asg.fieldId);
                const grp = groups.find((g) => g.id === asg.groupId);
                if (!def) return null;
                const selected = selectedAsg?.id === asg.id;
                return (
                  <div
                    key={asg.id}
                    draggable
                    onDragStart={() => setDraggedId(asg.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropOnRow(index)}
                    onClick={() => setSelectedAsgId(asg.id)}
                    className={cn(
                      "flex cursor-pointer flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-[12.5px] transition-colors",
                      selected
                        ? "border-[#1a63eb] bg-[#ebf3ff]/50"
                        : "border-border-subtle bg-bg-app/40 hover:border-border-strong",
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <GripVertical className="h-3.5 w-3.5 text-text-placeholder" />
                      <span className="font-medium text-text-primary">
                        {asg.overrideLabel || def.label}
                      </span>
                      <span className="rounded bg-white px-1.5 py-0.5 text-[10.5px] text-text-muted">
                        {grp?.name ?? "Group"}
                      </span>
                      <span className="rounded bg-white px-1.5 py-0.5 text-[10.5px] capitalize text-text-secondary">
                        {asg.width}
                      </span>
                      {asg.required ? (
                        <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-medium text-rose-700">
                          Required
                        </span>
                      ) : null}
                      {asg.readOnly ? (
                        <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-700">
                          Read-only
                        </span>
                      ) : null}
                    </div>

                    <div
                      className="flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => moveAsg(index, -1)}
                        className="rounded p-1 text-text-muted hover:bg-white"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveAsg(index, 1)}
                        className="rounded p-1 text-text-muted hover:bg-white"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftAssignments((prev) =>
                            prev.filter((x) => x.id !== asg.id),
                          )
                        }
                        className="rounded p-1 text-text-muted hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Viewport Preview */}
          <div className="rounded-md border border-border-default bg-bg-app/60 p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[12.5px] font-semibold text-text-primary">
                Live Form Preview ({device})
              </p>
            </div>
            <div
              className={cn(
                "mx-auto rounded-md border border-border-default bg-white p-4 transition-all",
                device === "mobile"
                  ? "max-w-[380px]"
                  : device === "tablet"
                    ? "max-w-[680px]"
                    : "w-full",
              )}
            >
              <DynamicFormRenderer
                key={`${activeForm.id}-${layoutMode}-${draftAssignments.length}`}
                form={activeForm}
                assignmentsOverride={draftAssignments}
                layoutOverride={device === "mobile" ? "single" : layoutMode}
                submitLabel="Test Live Validation"
              />
            </div>
          </div>
        </div>

        {/* Right Inspector: Per-Form Field Overrides */}
        <aside className="h-fit space-y-4 rounded-md border border-border-default bg-white p-4">
          <p className="border-b border-border-subtle pb-2 text-[13px] font-semibold text-text-primary">
            Form-Specific Field Properties
          </p>
          {selectedAsg ? (
            <div className="space-y-3">
              <div>
                <p className="text-[12.5px] font-medium text-text-primary">
                  {fields.find((f) => f.id === selectedAsg.fieldId)?.label}
                </p>
                <p className="text-[11px] text-text-muted">
                  Overrides apply only to {activeForm.name}
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-[12px] font-medium text-text-primary">
                  Form Label Override
                </label>
                <input
                  type="text"
                  value={selectedAsg.overrideLabel ?? ""}
                  onChange={(e) =>
                    updateAsg(selectedAsg.id, {
                      overrideLabel: e.target.value || undefined,
                    })
                  }
                  placeholder="Inherit global label"
                  className="h-8 w-full rounded-md border border-border-default px-2.5 text-[12.5px]"
                />
              </div>

              <Select
                label="Section / Group"
                value={selectedAsg.groupId}
                onChange={(e) =>
                  updateAsg(selectedAsg.id, { groupId: e.target.value })
                }
                options={groups.map((g) => ({ label: g.name, value: g.id }))}
              />

              <Select
                label="Field Width"
                value={selectedAsg.width}
                onChange={(e) =>
                  updateAsg(selectedAsg.id, {
                    width: e.target.value as FieldWidth,
                  })
                }
                options={[
                  { label: "Full Width", value: "full" },
                  { label: "Half (1/2)", value: "half" },
                  { label: "Third (1/3)", value: "third" },
                ]}
              />

              <div className="space-y-2 pt-1">
                {[
                  { label: "Required on this form", key: "required" as const },
                  { label: "Read-only on this form", key: "readOnly" as const },
                  { label: "Hidden on this form", key: "hidden" as const },
                  { label: "Disabled", key: "disabled" as const },
                  { label: "Show in Profile View", key: "showInProfile" as const },
                  { label: "Show in Table Columns", key: "showInList" as const },
                ].map((opt) => (
                  <label
                    key={opt.key}
                    className="flex items-center justify-between rounded border border-border-subtle bg-bg-app px-2.5 py-1.5 text-[12px]"
                  >
                    <span>{opt.label}</span>
                    <input
                      type="checkbox"
                      checked={selectedAsg[opt.key]}
                      onChange={(e) =>
                        updateAsg(selectedAsg.id, { [opt.key]: e.target.checked })
                      }
                      className="rounded accent-[#1a63eb]"
                    />
                  </label>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-[12px] text-text-muted">
              Select a field on the canvas to configure overrides.
            </p>
          )}
        </aside>
      </div>

      <Modal
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        title={`Version History — ${activeForm.name}`}
        subtitle="Published snapshots support instant rollback."
        footer={
          <Button variant="outline" onClick={() => setHistoryOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-2.5">
          {activeForm.versionHistory.length === 0 ? (
            <p className="text-[12.5px] text-text-muted">
              Currently on initial baseline v{activeForm.version}. Publish changes
              to record version snapshots.
            </p>
          ) : (
            activeForm.versionHistory.map((snap) => (
              <div
                key={snap.version}
                className="flex items-center justify-between gap-3 rounded-md border border-border-default p-3"
              >
                <div>
                  <p className="text-[13px] font-semibold text-text-primary">
                    v{snap.version} · {snap.layoutMode}
                  </p>
                  <p className="text-[11.5px] text-text-muted">
                    {snap.note} · {snap.publishedAt} by {snap.publishedBy}
                  </p>
                </div>
                {snap.assignments.length > 0 ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      rollbackFormVersion(activeForm.id, snap.version);
                      setHistoryOpen(false);
                    }}
                  >
                    Rollback
                  </Button>
                ) : null}
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
}
