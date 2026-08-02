import { ITenantContext, UserRole, AuthenticationError, AuthorizationError } from '@metaos/core';

/**
 * Validates and constructs an immutable ITenantContext instance.
 * Throws AuthenticationError if tenantId or userId is missing.
 */
export function createTenantContext(
  tenantId: string | undefined | null,
  userId: string | undefined | null,
  userRole: UserRole = 'JUNIOR_MEDIA_BUYER',
  correlationId?: string
): ITenantContext {
  if (!tenantId || tenantId.trim() === '') {
    throw new AuthenticationError('Tenant Context Resolution Failed: Missing Organization/Tenant ID', {
      code: 'MISSING_TENANT_ID'
    });
  }

  if (!userId || userId.trim() === '') {
    throw new AuthenticationError('Tenant Context Resolution Failed: Missing User ID', {
      code: 'MISSING_USER_ID'
    });
  }

  return Object.freeze({
    tenantId: tenantId.trim(),
    userId: userId.trim(),
    userRole,
    correlationId: correlationId || `corr_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
  });
}

/**
 * Asserts that a target entity tenantId matches the active request tenant context.
 * Prevents cross-tenant data leakage.
 */
export function assertTenantAccess(context: ITenantContext, targetTenantId: string): void {
  if (context.tenantId !== targetTenantId) {
    throw new AuthorizationError(
      `Cross-Tenant Access Violation: Request Tenant '${context.tenantId}' attempted to access Resource Tenant '${targetTenantId}'`,
      {
        requestTenantId: context.tenantId,
        targetTenantId,
        userId: context.userId
      }
    );
  }
}
