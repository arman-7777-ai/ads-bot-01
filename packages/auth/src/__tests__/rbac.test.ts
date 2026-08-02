import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createTenantContext } from '../tenant-context.js';
import { hasPermission, authorize, assertRole } from '../rbac.js';
import { AuthorizationError } from '@metaos/core';

describe('RBAC Authorization Engine Suite', () => {
  it('OWNER role possesses all administrative permissions', () => {
    assert.equal(hasPermission('OWNER', 'organization:admin'), true);
    assert.equal(hasPermission('OWNER', 'budget:update'), true);
    assert.equal(hasPermission('OWNER', 'system:kill_switch'), true);
  });

  it('JUNIOR_MEDIA_BUYER role fails default-deny checks for admin actions', () => {
    assert.equal(hasPermission('JUNIOR_MEDIA_BUYER', 'organization:admin'), false);
    assert.equal(hasPermission('JUNIOR_MEDIA_BUYER', 'budget:update'), false);
    assert.equal(hasPermission('JUNIOR_MEDIA_BUYER', 'system:kill_switch'), false);
  });

  it('authorize() passes for authorized permissions and throws for unauthorized permissions', () => {
    const buyerCtx = createTenantContext('org_test123', 'user_buyer456', 'SENIOR_MEDIA_BUYER');
    
    // Should pass without error
    assert.doesNotThrow(() => {
      authorize(buyerCtx, 'campaign:read', 'budget:update');
    });

    // Should throw AuthorizationError for unassigned permission
    assert.throws(
      () => authorize(buyerCtx, 'organization:admin'),
      (err: unknown) => err instanceof AuthorizationError
    );
  });

  it('assertRole() enforces role whitelist', () => {
    const auditorCtx = createTenantContext('org_test123', 'user_auditor789', 'AUDITOR');

    assert.doesNotThrow(() => {
      assertRole(auditorCtx, ['AUDITOR', 'ADMIN']);
    });

    assert.throws(
      () => assertRole(auditorCtx, ['OWNER']),
      (err: unknown) => err instanceof AuthorizationError
    );
  });
});
