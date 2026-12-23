<div align="center">

# 🧩 React Dynamic Field Management & Form Engine UI

**Centralized Custom Fields Engine, Field Groups, Drag-and-Drop Form Builder, Conditional Rules, Field-Level RBAC & Typed Value Storage built with React 19, TypeScript, Vite, and Tailwind CSS v4.**

<p>
  <img src="https://img.shields.io/badge/React-19-087EA4?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-7.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Vite-8.x-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge" alt="MIT License" />
</p>

<br />

<img src="./docs/screenshots/dfm-overview.png" alt="Custom Fields Overview Dashboard" width="100%" />

</div>

---

## ✨ UI Showcase

<table>
  <tr>
    <td width="50%" align="center">
      <strong>🎛️ All Custom Fields &amp; Lifecycle Controls</strong>
      <br /><br />
      <img src="./docs/screenshots/dfm-fields.png" alt="All Custom Fields" width="100%" />
    </td>
    <td width="50%" align="center">
      <strong>🧱 Drag-and-Drop Form Builder &amp; Live Preview</strong>
      <br /><br />
      <img src="./docs/screenshots/dfm-builder.png" alt="Dynamic Form Builder" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>🔀 Conditional Logic &amp; Dependency Rules</strong>
      <br /><br />
      <img src="./docs/screenshots/dfm-rules.png" alt="Conditional Rules Engine" width="100%" />
    </td>
    <td width="50%" align="center">
      <strong>🛡️ Field-Level Permissions &amp; Sensitive Masking</strong>
      <br /><br />
      <img src="./docs/screenshots/dfm-permissions.png" alt="Field Permissions Matrix" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>🗄️ Centralized Typed Field Value Storage</strong>
      <br /><br />
      <img src="./docs/screenshots/dfm-values.png" alt="Centralized Field Values" width="100%" />
    </td>
    <td width="50%" align="center">
      <strong>📋 Forms Registry &amp; Reusable Field Overrides</strong>
      <br /><br />
      <img src="./docs/screenshots/dfm-forms.png" alt="Forms and Assignments" width="100%" />
    </td>
  </tr>
</table>

---

## 🚀 Architecture & Capabilities

- **37+ Field Types Across 7 Categories (`/fields/create`):** Text (`text`, `textarea`, `richtext`, `email`, `url`, `phone`, `password`), Numeric (`integer`, `decimal`, `currency`, `percentage`, `rating`, `autonumber`), Selection (`select`, `multiselect`, `radio`, `checkbox`, `toggle`, `boolean`), Date & Time (`date`, `time`, `datetime`, `daterange`, `timerange`, `duration`), File (`file`, `multifile`, `image`, `document`, `attachment`), Relationship (`rel_user`, `rel_department`, `rel_designation`, `rel_team`, `rel_customer`, `rel_project`, `rel_lookup`), and Advanced (`address`, `location`, `color`, `signature`, `formula`, `calculated`).
- **Centralized Definitions vs. Per-Form Overrides (`/forms`, `/form-builder`):** Reuse the exact same field (e.g., `employee_work_location`) across `Employee Create` (Required), `Employee Edit` (Read-Only override), and `Employee Profile` with `Single`, `Two-Column`, `Three-Column`, and `Tabs` layouts plus desktop/tablet/mobile live viewport preview, draft/publish versioning, and rollback.
- **Conditional, Cascading, Validation & Formula Engines (`/rules`):** Live `AND`/`OR` rules (`show`, `hide`, `require`, `optional`, `enable`, `disable`), cascading dropdowns (`Country -> State`), circular-dependency graph cycle blocking, cross-field & unique validation, and arithmetic formula evaluation (`base_salary + annual_bonus`).
- **Field-Level RBAC & Masking (`/permissions`):** Per-role Read/Write/Create/Update/Delete, sensitive value masking (`••••••••`), export/search gating, and department/team visibility with a live navbar **Role Preview** simulator.
- **Soft Delete, Recovery & Value Preservation (`/fields`, `/values`, `/audit`):** Deactivating or soft-deleting a field checks form & record dependencies and preserves stored record values (`custom_field_values`) while supporting restore, permanent purge, JSON import/export, and full audit trail inspection.

---

## 🛠️ Quick Start

```bash
npm install
npm run dev
```

Runs at **`http://localhost:3000`** and opens on `/overview`.
