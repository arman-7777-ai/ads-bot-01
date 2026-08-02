import { ITenantContext, UserRole, AuthorizationError } from '@metaos/core';
import { Permission, ROLE_PERMISSIONS_MATRIX } from './permissions.js';

/**
 * Checks whether a tenant role possesses a specific permission.
 * Default-deny: Returns false if role or permission is unmapped.
 */
export function hasPermission(role: UserRole, permission: Permission): boolean {
  const permissionsSet = ROLE_PERMISSIONS_MATRIX[role];
  if (!permissionsSet) {
    return false;
  }
  return permissionsSet.has(permission);
}

/**
 * Authorizes a request tenant context against required permissions.
 * Throws AuthorizationError if any required permission is lacking.
 */
export function authorize(context: ITenantContext, ...requiredPermissions: Permission[]): void {
  for (const permission of requiredPermissions) {
    if (!hasPermission(context.userRole, permission)) {
      throw new AuthorizationError(
        `RBAC Authorization Failed: Role '${context.userRole}' lacks required permission '${permission}'`,
        {
          userId: context.userId,
          tenantId: context.tenantId,
          userRole: context.userRole,
          missingPermission: permission
        }
      );
    }
  }
}

/**
 * Asserts that a request context user holds one of the required roles.
 * Throws AuthorizationError if user role is not included in allowedRoles.
 */
export function assertRole(context: ITenantContext, allowedRoles: UserRole[]): void {
  if (!allowedRoles.includes(context.userRole)) {
    throw new AuthorizationError(
      `Role Access Denied: User role '${context.userRole}' is not authorized. Allowed roles: ${allowedRoles.join(', ')}`,
      {
        userId: context.userId,
        tenantId: context.tenantId,
        userRole: context.userRole,
        allowedRoles
      }
    );
  }
}
