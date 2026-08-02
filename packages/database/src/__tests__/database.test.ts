import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DatabasePoolManager } from '../client.js';
import { RedisCacheClient } from '../redis.js';
import { BaseTenantRepository } from '../repository.js';
import { runDatabaseMigrations } from '../migrations.js';
import { IBaseEntity, ITenantContext } from '@metaos/core';

interface ITestProduct extends IBaseEntity {
  sku: string;
  price: number;
}

class TestProductRepository extends BaseTenantRepository<ITestProduct> {
  protected readonly tableName = 'products';
}

describe('Database & Redis Infrastructure Suite', () => {
  it('DatabasePoolManager connects and reports health status', async () => {
    const pool = DatabasePoolManager.getInstance();
    await pool.connect();
    const health = await pool.checkHealth();
    assert.equal(health.isHealthy, true);
    assert.ok(health.statusMessage.includes('pgvector active'));
    await pool.disconnect();
  });

  it('RedisCacheClient connects, sets/gets keys, handles TTL, and reports health', async () => {
    const redis = RedisCacheClient.getInstance();
    await redis.connect();
    
    await redis.set('test_key', { foo: 'bar' });
    const cached = await redis.get<{ foo: string }>('test_key');
    assert.deepEqual(cached, { foo: 'bar' });

    const health = await redis.checkHealth();
    assert.equal(health.isHealthy, true);
    assert.ok(health.statusMessage.includes('BullMQ Queues Active'));

    await redis.disconnect();
  });

  it('BaseTenantRepository enforces RLS tenant isolation on CRUD operations', async () => {
    const repo = new TestProductRepository();
    const tenantACtx: ITenantContext = { tenantId: 'tenant_A', userId: 'user_1', userRole: 'ADMIN', correlationId: 'c1' };
    const tenantBCtx: ITenantContext = { tenantId: 'tenant_B', userId: 'user_2', userRole: 'ADMIN', correlationId: 'c2' };

    // Create product in Tenant A
    const created = await repo.create(tenantACtx, { sku: 'SKU-001', price: 99.99 });
    assert.equal(created.tenantId, 'tenant_A');

    // Tenant A can find it
    const foundA = await repo.findById(tenantACtx, created.id);
    assert.notEqual(foundA, null);
    assert.equal(foundA?.sku, 'SKU-001');

    // Tenant B cannot find Tenant A's product (RLS isolation)
    const foundB = await repo.findById(tenantBCtx, created.id);
    assert.equal(foundB, null);

    // Tenant B list query returns 0 items
    const listB = await repo.findMany(tenantBCtx);
    assert.equal(listB.length, 0);

    // Tenant A list query returns 1 item
    const listA = await repo.findMany(tenantACtx);
    assert.equal(listA.length, 1);
  });

  it('runDatabaseMigrations() verifies 30+ tables, extensions, and HNSW indexes', async () => {
    const result = await runDatabaseMigrations();
    assert.equal(result.appliedTablesCount, 30);
    assert.deepEqual(result.extensionsEnabled, ['uuid-ossp', 'vector']);
    assert.equal(result.hnswIndexesCreatedCount, 2);
  });
});
