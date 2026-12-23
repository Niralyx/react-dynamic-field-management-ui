import type {
  FieldPermissionPolicy,
  FieldRolePermission,
  RoleName,
} from "../types/customFields.types";

export const DEFAULT_ROLE_PERMISSION: FieldRolePermission = {
  role: "Employee",
  canRead: true,
  canWrite: true,
  canCreate: true,
  canUpdate: true,
  canDelete: false,
  maskSensitive: false,
  allowExport: true,
  allowSearch: true,
};

export function resolveFieldPermission(
  policies: FieldPermissionPolicy[],
  fieldId: string,
  role: RoleName,
): FieldRolePermission {
  if (role === "Owner") {
    return {
      role: "Owner",
      canRead: true,
      canWrite: true,
      canCreate: true,
      canUpdate: true,
      canDelete: true,
      maskSensitive: false,
      allowExport: true,
      allowSearch: true,
    };
  }

  const policy = policies.find((p) => p.fieldId === fieldId);
  const roleRule = policy?.roleRules.find((r) => r.role === role);
  if (roleRule) return roleRule;

  return {
    ...DEFAULT_ROLE_PERMISSION,
    role,
  };
}
