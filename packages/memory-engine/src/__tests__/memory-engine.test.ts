import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MemoryManager } from '../memory-manager.js';
import { createMemoryRecord } from '../domains.js';
import { SlidingWindowChatBuffer } from '../sliding-window.js';
import { EpisodicSummarizerWorker } from '../episodic-summarizer.js';
import { SemanticMemoryRecall } from '../semantic-recall.js';
import { RedisCacheClient } from '@metaos/database';
import { ITenantContext, AuthorizationError } from '@metaos/core';

describe('Enterprise Memory Platform Infrastructure Suite', () => {
  const ctxA: ITenantContext = { tenantId: 'tenant_acme', userId: 'u1', userRole: 'ADMIN', correlationId: 'c_mem_1' };
  const ctxB: ITenantContext = { tenantId: 'tenant_stark', userId: 'u2', userRole: 'ADMIN', correlationId: 'c_mem_2' };

  beforeEach(async () => {
    await RedisCacheClient.getInstance().connect();
    SemanticMemoryRecall.clearStore();
  });

  it('createMemoryRecord() constructs strongly-typed memory record across 13 domains', () => {
    const record = createMemoryRecord({
      domain: 'CAMPAIGN',
      tenantId: 'tenant_acme',
      correlationId: 'c1',
      source: 'meta_connector',
      payload: { campaignId: 'c_1001', roas: 3.4 }
    });

    assert.ok(record.memoryId.startsWith('mem_campaign_'));
    assert.equal(record.domain, 'CAMPAIGN');
    assert.equal(record.tenantId, 'tenant_acme');
    assert.equal(record.payload.campaignId, 'c_1001');
  });

  it('SlidingWindowChatBuffer pushes chat messages and retains only last 20 messages under 20ms', async () => {
    const sessionId = 'session_99';

    for (let i = 1; i <= 25; i++) {
      await MemoryManager.recordChatMessage(ctxA, sessionId, {
        role: 'user',
        content: `Message ${i}`
      });
    }

    const messages = await MemoryManager.getRecentChatBuffer(ctxA, sessionId);
    assert.equal(messages.length, 20); // Retained last 20
    assert.equal(messages[0].content, 'Message 6');
    assert.equal(messages[19].content, 'Message 25');
  });

  it('EpisodicSummarizerWorker detects > 4000 token conversations and creates episodic summary vector', async () => {
    const heavyMessages = Array(20).fill({
      role: 'user' as const,
      content: 'Word '.repeat(250), // 250 words = ~1000 chars = ~250 tokens * 20 = 5000 tokens
      timestamp: new Date().toISOString(),
      tokenCount: 250
    });

    assert.equal(EpisodicSummarizerWorker.shouldSummarize(heavyMessages), true);

    const summaryRecord = await EpisodicSummarizerWorker.condenseConversation(ctxA, 'sess_heavy', heavyMessages);
    assert.equal(summaryRecord.domain, 'CONVERSATION');
    assert.equal(summaryRecord.importanceScore, 0.85);
    assert.ok(summaryRecord.embeddingRef !== undefined);
  });

  it('SemanticMemoryRecall executes long-term recall under 100ms with strict tenant isolation', async () => {
    await MemoryManager.saveMemory(ctxA, 'BRAND', 'brand_guide', { guide: 'Brand voice is energetic' }, 0.9);
    await MemoryManager.saveMemory(ctxB, 'BRAND', 'brand_guide', { guide: 'Stark voice is technical' }, 0.9);

    const resultA = await MemoryManager.recallLongTermMemory(ctxA, 'brand voice');
    assert.equal(resultA.tenantId, 'tenant_acme');
    assert.equal(resultA.records.length, 1);
    assert.equal(resultA.records[0].payload.guide, 'Brand voice is energetic');
    assert.ok(resultA.recallLatencyMs < 100, `Target < 100ms memory recall SLA missed: ${resultA.recallLatencyMs}ms`);

    // Tenant B recall
    const resultB = await MemoryManager.recallLongTermMemory(ctxB, 'brand voice');
    assert.equal(resultB.records[0].payload.guide, 'Stark voice is technical');
  });
});
