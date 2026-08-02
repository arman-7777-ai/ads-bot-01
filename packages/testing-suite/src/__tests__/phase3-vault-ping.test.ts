import assert from 'node:assert';
import { test, describe } from 'node:test';
import { ShopifyConnector } from '@metaos/connector-shopify';
import { MetaConnector } from '@metaos/connector-meta';
import { MetaOSError } from '@metaos/core';

describe('Phase 3 Real Vault Ping Handshake Test Suite', () => {
  test('ShopifyConnector executes real live handshake ping and throws typed error on invalid token', async () => {
    const connector = new ShopifyConnector();
    await connector.initialize('test_tenant', { shopDomain: 'store.myshopify.com', accessToken: 'invalid_shpat' });

    await assert.rejects(
      async () => {
        await connector.fetchLiveTelemetry('store.myshopify.com', 'invalid_shpat');
      },
      (err: unknown) => {
        assert.ok(err instanceof MetaOSError);
        assert.ok(err.code === 'AUTHENTICATION_ERROR' || err.code === 'SHOPIFY_API_ERROR' || err.code === 'SHOPIFY_REQUEST_FAILED');
        return true;
      }
    );
  });

  test('MetaConnector executes real live handshake ping and throws typed error on invalid token', async () => {
    const connector = new MetaConnector();
    await connector.initialize('test_tenant', { adAccountId: 'act_10928374', accessToken: 'invalid_eaag' });

    await assert.rejects(
      async () => {
        await connector.fetchLiveTelemetry('act_10928374', 'invalid_eaag');
      },
      (err: unknown) => {
        assert.ok(err instanceof MetaOSError);
        assert.ok(err.code === 'AUTHENTICATION_ERROR' || err.code === 'META_REQUEST_FAILED');
        return true;
      }
    );
  });
});
