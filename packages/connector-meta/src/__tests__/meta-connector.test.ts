import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MetaConnector } from '../meta-connector.js';
import { MetaOSError } from '@metaos/core';

describe('Meta Ads Connector Suite', () => {
  it('MetaConnector initializes and completes authentication', async () => {
    const connector = new MetaConnector();
    await connector.initialize('tenant_test123', { adAccountId: 'act_109283746' });

    const health = await connector.healthCheck('tenant_test123');
    assert.equal(health.isHealthy, true);
    assert.ok(health.statusMessage.includes('act_109283746'));

    const authResult = await connector.authenticate({
      accessToken: 'EAAG_test_system_token_123',
      adAccountId: '109283746'
    });

    assert.equal(authResult.accessToken, 'EAAG_test_system_token_123');
    assert.ok(authResult.expiresAt instanceof Date);
  });

  it('fetchLiveTelemetry throws typed MetaOSError when network fetch fails instead of returning fake metrics', async () => {
    const connector = new MetaConnector();
    await connector.initialize('tenant_test123', { adAccountId: 'act_invalid_999999' });

    await assert.rejects(
      async () => {
        await connector.fetchLiveTelemetry('act_invalid_999999', 'invalid_token');
      },
      (err: unknown) => {
        assert.ok(err instanceof MetaOSError);
        assert.ok(err.code === 'AUTHENTICATION_ERROR' || err.code === 'META_TELEMETRY_FAILED' || err.code === 'META_GRAPH_ERROR' || err.code === 'META_REQUEST_FAILED');
        return true;
      }
    );
  });

  it('MetaConnector exposes Campaign, AdSet, Creative, Audience, CAPI, and Batch API mutation signatures', () => {
    const connector = new MetaConnector();
    assert.equal(typeof connector.createCampaign, 'function');
    assert.equal(typeof connector.updateCampaign, 'function');
    assert.equal(typeof connector.pauseCampaign, 'function');
    assert.equal(typeof connector.resumeCampaign, 'function');
    assert.equal(typeof connector.duplicateCampaign, 'function');
    assert.equal(typeof connector.deleteCampaign, 'function');
    assert.equal(typeof connector.createAdSet, 'function');
    assert.equal(typeof connector.scaleAdSetBudget, 'function');
    assert.equal(typeof connector.createAdCreative, 'function');
    assert.equal(typeof connector.createAd, 'function');
    assert.equal(typeof connector.createCustomAudience, 'function');
    assert.equal(typeof connector.sendPixelEvent, 'function');
    assert.equal(typeof connector.executeBatchRequest, 'function');
  });
});
