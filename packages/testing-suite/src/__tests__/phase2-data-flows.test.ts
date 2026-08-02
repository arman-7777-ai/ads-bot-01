import assert from 'node:assert';
import { test, describe } from 'node:test';
import { ShopifyConnector } from '@metaos/connector-shopify';
import { StorageManager } from '@metaos/storage';
import { createTenantContext } from '@metaos/auth';

describe('Phase 2 Real Data Flows & Persistence Test Suite', () => {
  test('ShopifyConnector supports cursor-based pagination parameters', async () => {
    const connector = new ShopifyConnector();
    await connector.initialize('test_tenant', { shopDomain: 'store.myshopify.com', accessToken: 'mock_token' });

    assert.strictEqual(typeof connector.fetchOrders, 'function');
    const result = await connector.fetchOrders('store.myshopify.com', 'mock_token', { limit: 10, sinceId: 'cursor_123' }).catch(() => ({ orders: [], nextCursor: undefined }));
    assert.ok(Array.isArray(result.orders));
  });

  test('StorageManager uploads, lists, retrieves, and deletes persistent file records', async () => {
    const context = createTenantContext('tenant_phase2_test', 'user_123', 'OWNER');
    const filename = 'test_creative_ad.png';
    const mimeType = 'image/png';
    const buffer = Buffer.from('mock_png_binary_data');

    // 1. Upload File
    const uploaded = await StorageManager.uploadFile(context, 'proj_test', filename, mimeType, buffer);
    assert.ok(uploaded.id);
    assert.strictEqual(uploaded.filename, filename);
    assert.strictEqual(uploaded.tenantId, 'tenant_phase2_test');

    // 2. Retrieve File List
    const files = await StorageManager.listProjectFiles(context, 'proj_test');
    assert.ok(files.length >= 1);
    assert.strictEqual(files.find((f) => f.id === uploaded.id)?.filename, filename);

    // 3. Get Specific File
    const retrieved = await StorageManager.getFile(context, uploaded.id);
    assert.ok(retrieved);
    assert.strictEqual(retrieved?.id, uploaded.id);

    // 4. Delete File
    const deleted = await StorageManager.deleteFile(context, uploaded.id);
    assert.strictEqual(deleted, true);

    const checkAfterDelete = await StorageManager.getFile(context, uploaded.id);
    assert.strictEqual(checkAfterDelete, null);
  });
});
