import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createTenantContext, assertTenantAccess } from '../tenant-context.js';
import { AuthenticationError, AuthorizationError } from '@metaos/core';

describe('Multi-Tenancy & Tenant Context Isolation Suite', () => {
  it('creates valid immutable ITenantContext object', () => {
    const ctx = createTenantContext('org_alpha', 'user_001', 'ADMIN');
    assert.equal(ctx.tenantId, 'org_alpha');
    assert.equal(ctx.userId, 'user_001');
    assert.equal(ctx.userRole, 'ADMIN');
    assert.ok(ctx.correlationId.startsWith('corr_'));
  });

  it('throws AuthenticationError when tenantId or userId is missing', () => {
    assert.throws(
      () => createTenantContext('', 'user_001'),
      (err: unknown) => err instanceof AuthenticationError
    );

    assert.throws(
      () => createTenantContext('org_alpha', ''),
      (err: unknown) => err instanceof AuthenticationError
    );
  });

  it('assertTenantAccess() succeeds when tenant matches', () => {
    const ctx = createTenantContext('org_alpha', 'user_001');
    assert.doesNotThrow(() => {
      assertTenantAccess(ctx, 'org_alpha');
    });
  });

  it('Simulated Cross-Tenant Attack: assertTenantAccess() blocks cross-tenant access', () => {
    const victimCtx = createTenantContext('org_victim', 'user_attacker', 'ADMIN');

    assert.throws(
      () => assertTenantAccess(victimCtx, 'org_target_secret'),
      (err: any) => {
        return err instanceof AuthorizationError && err.message.includes('Cross-Tenant Access Violation');
      }
    );
  });
});
