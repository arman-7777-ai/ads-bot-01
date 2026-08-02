import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { IncrementalIndexBuilder, ISearchableEntity } from '../index-builder.js';
import { FuzzySearchEngine } from '../fuzzy-engine.js';
import { CommandRegistry } from '../command-registry.js';
import { GlobalSearchManager } from '../search-manager.js';
import { ITenantContext } from '@metaos/core';

describe('Enterprise Command Palette & Global Search Suite', () => {
  const ctxOwner: ITenantContext = { tenantId: 'tenant_acme', userId: 'u0', userRole: 'OWNER', correlationId: 'c_srch_0' };
  const ctxAdmin: ITenantContext = { tenantId: 'tenant_acme', userId: 'u1', userRole: 'ADMIN', correlationId: 'c_srch_1' };
  const ctxBuyer: ITenantContext = { tenantId: 'tenant_acme', userId: 'u2', userRole: 'JUNIOR_MEDIA_BUYER', correlationId: 'c_srch_2' };

  beforeEach(() => {
    IncrementalIndexBuilder.clearIndex();
  });

  it('IncrementalIndexBuilder indexes entities and enforces RBAC role privileges', () => {
    const publicDoc: ISearchableEntity = {
      entityId: 'doc_1',
      entityType: 'KNOWLEDGE',
      tenantId: 'tenant_acme',
      displayTitle: 'Media Buyer SOP 2024',
      description: 'Standard operating procedures for scaling budgets',
      keywords: ['SOP', 'scaling', 'budget'],
      rankingScore: 1.0,
      lastUpdated: new Date().toISOString()
    };

    const ownerDoc: ISearchableEntity = {
      entityId: 'doc_owner',
      entityType: 'KNOWLEDGE',
      tenantId: 'tenant_acme',
      displayTitle: 'Owner Financial Audit',
      description: 'Private financial records',
      keywords: ['finance', 'owner'],
      requiredRole: 'OWNER',
      rankingScore: 1.0,
      lastUpdated: new Date().toISOString()
    };

    GlobalSearchManager.indexEntity(ctxOwner, publicDoc);
    GlobalSearchManager.indexEntity(ctxOwner, ownerDoc);

    const ownerResults = IncrementalIndexBuilder.getEntitiesForTenant(ctxOwner);
    const buyerResults = IncrementalIndexBuilder.getEntitiesForTenant(ctxBuyer);

    assert.equal(ownerResults.length, 2);
    assert.equal(buyerResults.length, 1); // Owner doc filtered out for junior buyer
  });

  it('FuzzySearchEngine executes weighted search under 20ms SLA', () => {
    GlobalSearchManager.indexEntity(ctxAdmin, {
      entityId: 'p_101',
      entityType: 'PRODUCT',
      tenantId: 'tenant_acme',
      displayTitle: 'Leather Jacket Premium',
      description: 'High quality outer wear',
      keywords: ['jacket', 'apparel'],
      rankingScore: 1.0,
      lastUpdated: new Date().toISOString()
    });

    const res = GlobalSearchManager.executeGlobalSearch(ctxAdmin, 'jacket');

    assert.equal(res.tenantId, 'tenant_acme');
    assert.equal(res.results.length, 1);
    assert.equal(res.results[0].entity.entityId, 'p_101');
    assert.ok(res.searchLatencyMs < 20, `Target < 20ms fuzzy search SLA missed: ${res.searchLatencyMs}ms`);
  });

  it('CommandRegistry registers default commands and slash tokens under 50ms palette open SLA', () => {
    const startTime = Date.now();
    const commands = CommandRegistry.getAllCommands();
    const openLatencyMs = Date.now() - startTime;

    assert.ok(commands.length >= 3);
    assert.ok(commands.some((c) => c.slashToken === '/scale_budget'));
    assert.ok(openLatencyMs < 50, `Target < 50ms command palette open SLA missed: ${openLatencyMs}ms`);
  });
});
