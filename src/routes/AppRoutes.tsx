import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "../components/layout/AppLayout";
import { AuditHistory } from "../modules/custom-fields/pages/AuditHistory";
import { ConditionalRules } from "../modules/custom-fields/pages/ConditionalRules";
import { CreateField } from "../modules/custom-fields/pages/CreateField";
import { CustomFieldsDashboard } from "../modules/custom-fields/pages/CustomFieldsDashboard";
import { FieldDetails } from "../modules/custom-fields/pages/FieldDetails";
import { FieldGroups } from "../modules/custom-fields/pages/FieldGroups";
import { FieldPermissions } from "../modules/custom-fields/pages/FieldPermissions";
import { FieldsList } from "../modules/custom-fields/pages/FieldsList";
import { FieldValues } from "../modules/custom-fields/pages/FieldValues";
import { FormAssignments } from "../modules/custom-fields/pages/FormAssignments";
import { FormBuilder } from "../modules/custom-fields/pages/FormBuilder";
import { Settings } from "../modules/custom-fields/pages/Settings";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/overview" replace />} />
        <Route path="/overview" element={<CustomFieldsDashboard />} />
        <Route path="/fields" element={<FieldsList />} />
        <Route path="/fields/create" element={<CreateField mode="create" />} />
        <Route path="/fields/:id" element={<FieldDetails />} />
        <Route path="/fields/:id/edit" element={<CreateField mode="edit" />} />
        <Route path="/groups" element={<FieldGroups />} />
        <Route path="/form-builder" element={<FormBuilder />} />
        <Route path="/forms" element={<FormAssignments />} />
        <Route path="/rules" element={<ConditionalRules />} />
        <Route path="/permissions" element={<FieldPermissions />} />
        <Route path="/values" element={<FieldValues />} />
        <Route path="/audit" element={<AuditHistory />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/overview" replace />} />
      </Route>
    </Routes>
  );
}
