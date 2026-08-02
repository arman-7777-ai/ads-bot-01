import { ITenantContext } from '@metaos/core';
import { Permission } from './permissions.js';
import { authorize } from './rbac.js';
import { SecurityAuditLogger } from './audit-hooks.js';

export interface IAuthenticatedRequest {
  tenantContext: ITenantContext;
  headers: Record<string, string | string[] | undefined>;
}

/**
 * Middleware handler enforcing RBAC permission requirements on incoming HTTP requests.
 */
export function withRBACGuard(
  req: IAuthenticatedRequest,
  requiredPermissions: Permission[],
  handlerName: string = 'api_endpoint'
): void {
  try {
    authorize(req.tenantContext, ...requiredPermissions);
  } catch (error) {
    SecurityAuditLogger.logAccessDenied(req.tenantContext, handlerName, requiredPermissions.join(','));
    throw error;
  }
}
