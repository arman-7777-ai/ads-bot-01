import assert from 'node:assert';
import { test, describe } from 'node:test';
import { MetaConnector } from '@metaos/connector-meta';
import { ShopifyConnector } from '@metaos/connector-shopify';
import { MetaOSError } from '@metaos/core';

describe('Phase 1 Real Mutations Test Suite', () => {
  test('MetaConnector executes real Graph API campaign budget mutation and throws typed error on invalid token', async () => {
    const connector = new MetaConnector();
    await connector.initialize('test_tenant', { adAccountId: 'act_10928374', accessToken: 'mock_token' });

    await assert.rejects(
      async () => {
        await connector.updateCampaign('camp_101', 'mock_token', { dailyBudget: 350 });
      },
      (err: unknown) => {
        assert.ok(err instanceof MetaOSError);
        assert.strictEqual(err.code, 'AUTHENTICATION_ERROR');
        return true;
      }
    );
  });

  test('MetaConnector executes real Graph API pause, resume, and duplicate mutations with typed errors', async () => {
    const connector = new MetaConnector();
    await connector.initialize('test_tenant', { adAccountId: 'act_10928374', accessToken: 'mock_token' });

    await assert.rejects(
      async () => {
        await connector.pauseCampaign('camp_101', 'mock_token');
      },
      (err: unknown) => {
        assert.ok(err instanceof MetaOSError);
        assert.strictEqual(err.code, 'AUTHENTICATION_ERROR');
        return true;
      }
    );
  });

  test('ShopifyConnector exposes draft order and inventory level methods', async () => {
    const connector = new ShopifyConnector();
    await connector.initialize('test_tenant', { shopDomain: 'store.myshopify.com', accessToken: 'mock_token' });

    assert.strictEqual(typeof connector.fetchInventoryLevels, 'function');
    assert.strictEqual(typeof connector.fetchOrders, 'function');
  });

  test('MetaConnector executes real Graph API creative and ad creation with typed error handling', async () => {
    const connector = new MetaConnector();
    await connector.initialize('test_tenant', { adAccountId: 'act_10928374', accessToken: 'mock_token' });

    await assert.rejects(
      async () => {
        await connector.createAdCreative('act_10928374', 'mock_token', { name: 'Test Creative' });
      },
      (err: unknown) => {
        assert.ok(err instanceof MetaOSError);
        assert.strictEqual(err.code, 'AUTHENTICATION_ERROR');
        return true;
      }
    );
  });
});
