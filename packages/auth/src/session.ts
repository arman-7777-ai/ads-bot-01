import { ITenantContext, UserRole, AuthenticationError } from '@metaos/core';
import { createTenantContext } from './tenant-context.js';

export interface IClerkSessionClaims {
  sub: string; // User ID
  org_id?: string; // Clerk Organization ID (Tenant ID)
  org_role?: string; // Clerk Organization Role
}

/**
 * Parses Clerk session claims and returns a validated ITenantContext.
 */
export function resolveTenantContextFromClaims(claims: IClerkSessionClaims, correlationId?: string): ITenantContext {
  if (!claims || !claims.sub) {
    throw new AuthenticationError('Session Validation Failed: Invalid or missing Clerk session claims', {
      code: 'INVALID_SESSION_CLAIMS'
    });
  }

  const tenantId = claims.org_id || `personal_${claims.sub}`;
  const userRole: UserRole = mapClerkRoleToMetaOSRole(claims.org_role);

  return createTenantContext(tenantId, claims.sub, userRole, correlationId);
}

/**
 * Maps raw Clerk organization role strings to METAOS typed UserRole.
 */
export function mapClerkRoleToMetaOSRole(clerkRole?: string): UserRole {
  if (!clerkRole) return 'JUNIOR_MEDIA_BUYER';
  
  const normalized = clerkRole.toLowerCase().replace('org:', '');
  switch (normalized) {
    case 'admin':
    case 'org:admin':
      return 'ADMIN';
    case 'owner':
    case 'org:owner':
      return 'OWNER';
    case 'senior_buyer':
    case 'senior_media_buyer':
      return 'SENIOR_MEDIA_BUYER';
    case 'junior_buyer':
    case 'junior_media_buyer':
      return 'JUNIOR_MEDIA_BUYER';
    case 'auditor':
      return 'AUDITOR';
    case 'service_bot':
      return 'SERVICE_BOT';
    default:
      return 'JUNIOR_MEDIA_BUYER';
  }
}
