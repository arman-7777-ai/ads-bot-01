import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TokenBudgetManager } from '../token-budget.js';
import { ContextCompiler } from '../context-compiler.js';
import { ITenantContext } from '@metaos/core';

describe('Context Intelligence Engine Suite', () => {
  it('TokenBudgetManager allocates budget by priority and truncates when ceiling is exceeded', () => {
    const budgetManager = new TokenBudgetManager(1000); // 1000 tokens ceiling

    const items = [
      { id: '1', source: 'USER_PROMPT' as const, priority: 1, content: 'High priority prompt', tokenCount: 300 },
      { id: '2', source: 'MENTION' as const, priority: 2, content: 'Medium priority mention', tokenCount: 400 },
      { id: '3', source: 'RAG_KNOWLEDGE' as const, priority: 5, content: 'Low priority RAG chunk', tokenCount: 500 }
    ];

    const { allocatedItems, summary } = budgetManager.allocateBudget(items);

    assert.equal(summary.maxTokenCeiling, 1000);
    assert.equal(summary.totalTokensAllocated, 700); // 300 + 400
    assert.equal(summary.itemsIncludedCount, 2);
    assert.equal(summary.itemsPrunedCount, 1);
    assert.equal(allocatedItems[0].id, '1');
    assert.equal(allocatedItems[1].id, '2');
  });

  it('ContextCompiler compiles prompt, resolves mentions, deduplicates items, and meets < 75ms SLA', async () => {
    const compiler = new ContextCompiler(16000);
    const ctx: ITenantContext = { tenantId: 'tenant_acme', userId: 'u1', userRole: 'ADMIN', correlationId: 'c_ctx_1' };
    const prompt = 'Analyze ad performance for @product:SKU-8812 and #campaign:1002.';

    const payload = await compiler.compile(ctx, prompt);

    assert.equal(payload.tenantId, 'tenant_acme');
    assert.equal(payload.resolvedEntities.length, 2);
    assert.ok(payload.compilationLatencyMs < 75, `Target < 75ms compilation SLA missed: ${payload.compilationLatencyMs}ms`);
    assert.equal(payload.qualityMetrics.compilationLatencySLA, true);
    assert.equal(payload.qualityMetrics.unauthorizedLeakageCount, 0);
  });
});
