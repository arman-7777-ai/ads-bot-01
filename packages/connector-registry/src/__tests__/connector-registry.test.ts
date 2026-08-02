import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { KMSEnveloper } from '../kms.js';
import { TokenBucketRateLimiter } from '../rate-limiter.js';
import { CircuitBreaker } from '../circuit-breaker.js';
import { verifyShopifyHmac, verifyMetaHmac } from '../webhook-crypto.js';
import { ConnectorManager } from '../connector-manager.js';
import { ConnectorRateLimitError, CircuitBreakerOpenError } from '@metaos/core';
import crypto from 'node:crypto';

describe('Universal Connector Engine Infrastructure Suite', () => {
  const MASTER_SECRET = 'master_kms_secret_key_32bytes_long!!';

  it('KMSEnveloper encrypts and decrypts OAuth access tokens using AES-256-GCM', () => {
    const plainToken = 'shpat_1234567890abcdefghijklmnopqrstuvwxyz';
    const encrypted = KMSEnveloper.encrypt(plainToken, MASTER_SECRET);

    assert.equal(encrypted.algorithm, 'aes-256-gcm');
    assert.notEqual(encrypted.cipherText, plainToken);

    const decrypted = KMSEnveloper.decrypt(encrypted, MASTER_SECRET);
    assert.equal(decrypted, plainToken);
  });

  it('TokenBucketRateLimiter consumes tokens and throws ConnectorRateLimitError on capacity exhaustion', () => {
    const limiter = new TokenBucketRateLimiter({ capacity: 2, refillRatePerSecond: 1 });

    limiter.consume('Shopify', 1);
    limiter.consume('Shopify', 1);

    assert.throws(
      () => limiter.consume('Shopify', 1),
      (err: unknown) => err instanceof ConnectorRateLimitError && err.statusCode === 429
    );
  });

  it('CircuitBreaker transitions to OPEN after failure threshold', async () => {
    const breaker = new CircuitBreaker('MetaGraphAPI', { failureThreshold: 2, resetTimeoutMs: 1000 });

    try {
      await breaker.execute(async () => { throw new Error('API failure 1'); });
    } catch {}

    try {
      await breaker.execute(async () => { throw new Error('API failure 2'); });
    } catch {}

    assert.equal(breaker.getState(), 'OPEN');

    await assert.rejects(
      async () => breaker.execute(async () => 'should not execute'),
      (err: unknown) => err instanceof CircuitBreakerOpenError && err.statusCode === 503
    );
  });

  it('verifyShopifyHmac() verifies valid Shopify HMAC signatures using timing-safe comparison', () => {
    const body = '{"id": 12345, "title": "Test Product"}';
    const secret = 'shpss_secret_123';
    const validHmac = crypto.createHmac('sha256', secret).update(body).digest('base64');

    assert.equal(verifyShopifyHmac(body, validHmac, secret), true);
    assert.equal(verifyShopifyHmac(body, 'invalid_hmac', secret), false);
  });

  it('verifyMetaHmac() verifies valid Meta hub signatures', () => {
    const body = '{"entry": [{"id": "1001"}]}';
    const appSecret = 'meta_app_secret_abc';
    const hash = crypto.createHmac('sha256', appSecret).update(body).digest('hex');
    const validHeader = `sha256=${hash}`;

    assert.equal(verifyMetaHmac(body, validHeader, appSecret), true);
    assert.equal(verifyMetaHmac(body, 'sha256=invalid', appSecret), false);
  });

  it('ConnectorManager registers and discovers connector instances', () => {
    const manager = ConnectorManager.getInstance();
    manager.clearRegistry();

    const mockConnector = {
      connectorId: 'shopify',
      connectorVersion: '2024-07',
      providerName: 'Shopify',
      initialize: async () => {},
      authenticate: async () => ({ accessToken: 'token' }),
      healthCheck: async () => ({ isHealthy: true, statusMessage: 'OK' })
    };

    manager.registerConnector(mockConnector);
    assert.equal(manager.listRegisteredConnectors().includes('shopify'), true);
    assert.equal(manager.getConnector('shopify').providerName, 'Shopify');
  });
});
