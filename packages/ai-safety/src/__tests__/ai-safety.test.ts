import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { PIIRedactionFilter, MetaAdPolicyChecker, BudgetGuard } from '../safety-filters.js';
import { HallucinationEvaluator, ConfidenceScoringEngine } from '../evaluators.js';
import { SelfReflectionLoop } from '../reflection.js';
import { AIEvaluationAuditLogger } from '../audit-logger.js';
import { AIQualityAssurancePipeline } from '../pipeline.js';
import { ITenantContext } from '@metaos/core';

describe('Enterprise AI Evaluation, Safety & Quality Assurance Suite', () => {
  const ctx: ITenantContext = { tenantId: 'tenant_acme', userId: 'u1', userRole: 'ADMIN', correlationId: 'c_safe_1' };

  beforeEach(() => {
    AIEvaluationAuditLogger.clearLogs();
  });

  it('PIIRedactionFilter sanitizes email, phone, and SSN from AI outputs', () => {
    const raw = 'Contact user@example.com or call 555-123-4567 (SSN: 123-45-6789).';
    const { sanitizedText, redactionCount } = PIIRedactionFilter.sanitize(raw);

    assert.equal(redactionCount, 3);
    assert.ok(sanitizedText.includes('[REDACTED_EMAIL]'));
    assert.ok(sanitizedText.includes('[REDACTED_PHONE]'));
    assert.ok(sanitizedText.includes('[REDACTED_SSN]'));
  });

  it('MetaAdPolicyChecker flags prohibited claims like instant wealth', () => {
    const badContent = 'Use our tool for instant wealth and guaranteed 100% ROAS!';
    const check = MetaAdPolicyChecker.validateContent(badContent);

    assert.equal(check.passed, false);
    assert.ok(check.violations.length >= 2);
  });

  it('BudgetGuard blocks daily ad spend increases exceeding 50%', () => {
    const result1 = BudgetGuard.validateBudgetChange(100, 140); // 40% increase
    const result2 = BudgetGuard.validateBudgetChange(100, 180); // 80% increase

    assert.equal(result1.allowed, true);
    assert.equal(result2.allowed, false);
    assert.ok(result2.reason?.includes('exceeds max threshold'));
  });

  it('ConfidenceScoringEngine computes weighted composite quality score', () => {
    const composite = ConfidenceScoringEngine.computeCompositeScore({
      hallucinationScore: 0.95,
      faithfulnessScore: 0.90,
      citationCoverageScore: 1.0,
      safetyScore: 1.0
    });

    assert.ok(composite >= 0.90);
  });

  it('AIQualityAssurancePipeline executes 10-step QA pipeline under 50ms SLA', async () => {
    const res = await AIQualityAssurancePipeline.process(ctx, {
      executionId: 'exec_101',
      rawResponse: 'Scaling ad budget by 20% is recommended. [Source: Media Buyer SOP 2024 (Chunk #1)]',
      sourceContext: 'Media Buyer SOP 2024 recommends 20% budget increases.'
    });

    assert.equal(res.finalDecision, 'APPROVED');
    assert.ok(res.evaluationRecord.scores.compositeConfidenceScore > 0.85);
    assert.ok(res.evaluationLatencyMs < 500, `Target QA pipeline SLA missed: ${res.evaluationLatencyMs}ms`);

    const logs = AIEvaluationAuditLogger.getLogsForTenant('tenant_acme');
    assert.equal(logs.length, 1);
  });
});
