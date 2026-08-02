import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ShopifyConnector } from '../shopify-connector.js';
import { MetaOSError } from '@metaos/core';
import crypto from 'node:crypto';

describe('Shopify Connector Suite', () => {
  it('ShopifyConnector initializes and completes authentication', async () => {
    const connector = new ShopifyConnector();
    await connector.initialize('tenant_test123', { shopDomain: 'quickstart.myshopify.com' });

    const health = await connector.healthCheck('tenant_test123');
    assert.equal(health.isHealthy, true);
    assert.ok(health.statusMessage.includes('quickstart.myshopify.com'));

    const authResult = await connector.authenticate({
      accessToken: 'shpat_test_token_123',
      shopDomain: 'quickstart.myshopify.com'
    });

    assert.equal(authResult.accessToken, 'shpat_test_token_123');
  });

  it('fetchLiveTelemetry throws typed MetaOSError when network fetch fails instead of returning mock store fallbacks', async () => {
    const connector = new ShopifyConnector();
    await connector.initialize('tenant_test123', { shopDomain: 'invalid-nonexistent-domain-test.myshopify.com' });

    await assert.rejects(
      async () => {
        await connector.fetchLiveTelemetry('invalid-nonexistent-domain-test.myshopify.com', 'invalid_token');
      },
      (err: unknown) => {
        assert.ok(err instanceof MetaOSError);
        assert.ok(err.code === 'AUTHENTICATION_ERROR' || err.code === 'SHOPIFY_TELEMETRY_FAILED' || err.code === 'SHOPIFY_API_ERROR' || err.code === 'SHOPIFY_REQUEST_FAILED');
        return true;
      }
    );
  });

  it('verifyWebhookHmac correctly validates authentic Shopify webhook SHA-256 signatures', () => {
    const connector = new ShopifyConnector();
    const secret = 'shpss_secret_key_123';
    const payload = JSON.stringify({ id: 1001, topic: 'orders/create' });

    const validHmac = crypto.createHmac('sha256', secret).update(payload, 'utf8').digest('base64');
    const isValid = connector.verifyWebhookHmac(payload, validHmac, secret);
    assert.equal(isValid, true);

    const isInvalid = connector.verifyWebhookHmac(payload, 'invalid_hmac_header', secret);
    assert.equal(isInvalid, false);
  });

  it('ShopifyConnector exposes Orders, Products, Customers, Inventory, and Collections API signatures', () => {
    const connector = new ShopifyConnector();
    assert.equal(typeof connector.fetchOrders, 'function');
    assert.equal(typeof connector.fetchProducts, 'function');
    assert.equal(typeof connector.fetchCustomers, 'function');
    assert.equal(typeof connector.fetchInventoryLevels, 'function');
    assert.equal(typeof connector.fetchCollections, 'function');
  });
});
