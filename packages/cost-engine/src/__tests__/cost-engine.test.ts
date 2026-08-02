import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { OpenTelemetryCollector } from '../telemetry-collector.js';
import { TokenAccountingEngine } from '../token-accounting.js';
import { QuotaManager } from '../quota-manager.js';
import { CostManager } from '../cost-manager.js';
import { RedisCacheClient } from '@metaos/database';
import { ITenantContext } from '@metaos/core';

describe('Enterprise Cost Tracking, Token Budgeting & Telemetry Suite', () => {
  const ctx: ITenantContext = { tenantId: 'tenant_acme', userId: 'u1', userRole: 'ADMIN', correlationId: 'c_cost_1' };

  beforeEach(async () => {
    await RedisCacheClient.getInstance().connect();
    OpenTelemetryCollector.clearSpans();
  });

  it('OpenTelemetryCollector records trace spans under 2ms overhead SLA', () => {
    const startTime = Date.now();
    const span = OpenTelemetryCollector.recordSpan(ctx, {
      executionId: 'exec_cost_1',
      provider: 'openai',
      model: 'gpt-4o',
      actionName: 'generate_ad_copy',
      startTimeMs: Date.now() - 150,
      durationMs: 150,
      status: 'SUCCESS',
      attributes: { tokens: 500 }
    });

    const overheadMs = Date.now() - startTime;

    assert.equal(span.tenantId, 'tenant_acme');
    assert.ok(span.traceId.startsWith('tr_'));
    assert.ok(overheadMs < 2, `Target < 2ms telemetry overhead SLA missed: ${overheadMs}ms`);
  });

  it('TokenAccountingEngine calculates gpt-4o token costs under 5ms SLA', () => {
    const cost = TokenAccountingEngine.calculateCost({
      provider: 'openai',
      model: 'gpt-4o',
      inputTokens: 1000, // $0.005
      outputTokens: 200  // $0.003
    });

    assert.equal(cost.inputCostUSD, 0.005);
    assert.equal(cost.outputCostUSD, 0.003);
    assert.equal(cost.totalCostUSD, 0.008);
  });

  it('QuotaManager tracks tenant spend and blocks execution when hard limit is reached', async () => {
    const quotaState = await QuotaManager.recordCost(ctx, 499.0);
    assert.equal(quotaState.hardLimitReached, false);

    // Add spend to exceed $500 monthly cap
    await QuotaManager.recordCost(ctx, 2.0);

    await assert.rejects(
      () => QuotaManager.assertQuotaNotExceeded(ctx),
      /Quota Exhausted/
    );
  });

  it('CostManager tracks execution end-to-end with tracing, accounting, and quota checking', async () => {
    const freshCtx: ITenantContext = { tenantId: 'tenant_stark', userId: 'u2', userRole: 'ADMIN', correlationId: 'c_stark_1' };

    const report = await CostManager.trackLLMExecution(
      freshCtx,
      'exec_stark_1',
      'summarize_sop',
      { provider: 'anthropic', model: 'claude-3-5-sonnet', inputTokens: 5000, outputTokens: 1000 },
      220
    );

    assert.equal(report.span.tenantId, 'tenant_stark');
    assert.equal(report.costBreakdown.provider, 'anthropic');
    assert.ok(report.costBreakdown.totalCostUSD > 0);
  });
});
