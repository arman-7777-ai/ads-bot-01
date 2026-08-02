import { UserRole } from '@metaos/core';

/**
 * METAOS Granular Permission Definitions
 */
export type Permission =
  | 'organization:read'
  | 'organization:write'
  | 'organization:admin'
  | 'user:read'
  | 'user:manage'
  | 'campaign:read'
  | 'campaign:create'
  | 'campaign:update'
  | 'campaign:delete'
  | 'campaign:publish'
  | 'budget:read'
  | 'budget:update'
  | 'ad:read'
  | 'ad:create'
  | 'ad:mutate'
  | 'analytics:read'
  | 'analytics:export'
  | 'connector:read'
  | 'connector:write'
  | 'connector:delete'
  | 'audit:read'
  | 'system:kill_switch';

/**
 * Role to Permission Assignment Matrix (Default-Deny Model)
 */
export const ROLE_PERMISSIONS_MATRIX: Record<UserRole, ReadonlySet<Permission>> = {
  OWNER: new Set<Permission>([
    'organization:read',
    'organization:write',
    'organization:admin',
    'user:read',
    'user:manage',
    'campaign:read',
    'campaign:create',
    'campaign:update',
    'campaign:delete',
    'campaign:publish',
    'budget:read',
    'budget:update',
    'ad:read',
    'ad:create',
    'ad:mutate',
    'analytics:read',
    'analytics:export',
    'connector:read',
    'connector:write',
    'connector:delete',
    'audit:read',
    'system:kill_switch'
  ]),
  ADMIN: new Set<Permission>([
    'organization:read',
    'organization:write',
    'user:read',
    'user:manage',
    'campaign:read',
    'campaign:create',
    'campaign:update',
    'campaign:delete',
    'campaign:publish',
    'budget:read',
    'budget:update',
    'ad:read',
    'ad:create',
    'ad:mutate',
    'analytics:read',
    'analytics:export',
    'connector:read',
    'connector:write',
    'audit:read'
  ]),
  SENIOR_MEDIA_BUYER: new Set<Permission>([
    'organization:read',
    'user:read',
    'campaign:read',
    'campaign:create',
    'campaign:update',
    'campaign:publish',
    'budget:read',
    'budget:update',
    'ad:read',
    'ad:create',
    'ad:mutate',
    'analytics:read',
    'analytics:export',
    'connector:read'
  ]),
  JUNIOR_MEDIA_BUYER: new Set<Permission>([
    'organization:read',
    'user:read',
    'campaign:read',
    'campaign:create',
    'campaign:update',
    'budget:read',
    'ad:read',
    'ad:create',
    'analytics:read'
  ]),
  AUDITOR: new Set<Permission>([
    'organization:read',
    'user:read',
    'campaign:read',
    'budget:read',
    'ad:read',
    'analytics:read',
    'audit:read'
  ]),
  SERVICE_BOT: new Set<Permission>([
    'campaign:read',
    'campaign:update',
    'ad:read',
    'ad:mutate',
    'analytics:read'
  ])
};
