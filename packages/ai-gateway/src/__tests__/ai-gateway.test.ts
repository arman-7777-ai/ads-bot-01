import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { ITenantContext, MetaOSError } from '@metaos/core';
import {
  AIGatewayRouter,
  ProviderRegistry,
  ProviderCircuitBreaker,
  ProviderSelectionEngine,
  IProviderAdapter,
  IProviderRequest,
  IProviderResponse,
  ProviderCategory
} from '../index.js';

class FailingMockProviderAdapter implements IProviderAdapter {
  public readonly providerId = 'failing_mock';
  public readonly providerName = 'Failing Mock Adapter';
  public readonly supportedCategories: ProviderCategory[] = ['LLM'];

  public async isHealthy(): Promise<boolean> {
    return true;
  }

  public async execute<T = unknown>(context: ITenantContext, request: IProviderRequest): Promise<IProviderResponse<T>> {
    throw new Error('Simulated Provider Failure');
  }
}

describe('AI Gateway & Vendor-Agnostic Provider Mesh Suite', () => {
  const ctx: ITenantContext = { tenantId: 'tenant_acme', userId: 'u1', userRole: 'ADMIN', correlationId: 'c_gw_1' };

  beforeEach(() => {
    ProviderRegistry.getInstance().clearRegistry();
  });

  it('ProviderRegistry registers and retrieves providers by category', () => {
    const registry = ProviderRegistry.getInstance();
    const llmProviders = registry.findProvidersByCategory('LLM');
    assert.ok(llmProviders.length >= 2);

    const openai = registry.getProvider('openai');
    assert.equal(openai.providerId, 'openai');
  });

  it('ProviderCircuitBreaker trips to OPEN state after consecutive failure threshold', () => {
    const cb = new ProviderCircuitBreaker({ failureThreshold: 3, recoveryWindowMs: 1000 });
    assert.equal(cb.getState(), 'CLOSED');

    cb.recordFailure();
    cb.recordFailure();
    assert.equal(cb.getState(), 'CLOSED');

    cb.recordFailure();
    assert.equal(cb.getState(), 'OPEN');
    assert.equal(cb.canExecute(), false);

    assert.throws(
      () => cb.assertCanExecute('test_provider'),
      (err: unknown) => {
        assert.ok(err instanceof MetaOSError);
        assert.equal((err as MetaOSError).code, 'CIRCUIT_BREAKER_OPEN');
        return true;
      }
    );
  });

  it('ProviderSelectionEngine executes automatic failover to local fallback when primary fails', async () => {
    const registry = ProviderRegistry.getInstance();
    registry.registerProvider(new FailingMockProviderAdapter());

    const response = await ProviderSelectionEngine.executeWithFallback(ctx, {
      category: 'LLM',
      prompt: 'Analyze CPA performance'
    }, { preferredProviderId: 'failing_mock' });

    assert.equal(response.providerId, 'local_fallback');
    assert.ok(String(response.output).includes('Analyze CPA performance'));
  });

  it('AIGatewayRouter completes request using Provider Mesh under tenant context validation', async () => {
    const router = new AIGatewayRouter();
    const res = await router.complete(ctx, {
      prompt: 'Generate Shopify ad copy options'
    });

    assert.ok(res.providerUsed === 'openai' || res.providerUsed === 'local_fallback');
    assert.ok(res.completion.length > 0);
  });
});
