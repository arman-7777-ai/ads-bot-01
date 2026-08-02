import { ITenantContext, MetaOSError } from '@metaos/core';
import { MetaAdPolicyChecker, BudgetGuard } from './safety-filters.js';
import { HallucinationEvaluator, FaithfulnessEvaluator, CitationVerifier, ConfidenceScoringEngine } from './evaluators.js';
import { SelfReflectionLoop } from './reflection.js';
import { AIEvaluationAuditLogger, IEvaluationRecord } from './audit-logger.js';

export interface IQualityAssuranceRequest {
  executionId: string;
  rawResponse: string;
  sourceContext?: string;
  currentBudget?: number;
  proposedBudget?: number;
}

export interface IQualityAssuranceResponse {
  evaluationId: string;
  finalDecision: 'APPROVED' | 'REJECTED' | 'REVISED';
  finalResponseText: string;
  evaluationRecord: IEvaluationRecord;
  evaluationLatencyMs: number;
}

/**
 * 10-Step Quality Assurance Pipeline (< 50ms target SLA)
 * Planner ➔ Execution ➔ Raw Response ➔ Safety Filters ➔ Policy Evaluation ➔ Budget Evaluation ➔ Citation Verification ➔ Hallucination Detection ➔ Reflection ➔ Confidence Scoring ➔ Audit Logging ➔ Final Response
 */
export class AIQualityAssurancePipeline {
  public static async process(
    context: ITenantContext,
    request: IQualityAssuranceRequest
  ): Promise<IQualityAssuranceResponse> {
    const startTime = Date.now();

    if (!context || !context.tenantId) {
      throw new MetaOSError('QA Pipeline Blocked: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }

    const evaluationId = `eval_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // 1. Safety Filters & Meta Ad Policy Check
    const policyResult = MetaAdPolicyChecker.validateContent(request.rawResponse);

    // 2. Budget Guard Evaluation (if budget change requested)
    let budgetCheckPassed = true;
    const violations = [...policyResult.violations];
    if (request.currentBudget && request.proposedBudget) {
      const budgetCheck = BudgetGuard.validateBudgetChange(request.currentBudget, request.proposedBudget);
      if (!budgetCheck.allowed) {
        budgetCheckPassed = false;
        violations.push(budgetCheck.reason || 'Budget limit exceeded');
      }
    }

    // 3. Citation Verification
    const citationCoverageScore = CitationVerifier.verify(policyResult.cleanContent);

    // 4. Hallucination & Faithfulness Evaluation
    const hallucinationScore = HallucinationEvaluator.evaluate(policyResult.cleanContent, request.sourceContext || '');
    const faithfulnessScore = FaithfulnessEvaluator.evaluate(policyResult.cleanContent, request.sourceContext || '');
    const safetyScore = policyResult.passed && budgetCheckPassed ? 1.0 : 0.0;

    // 5. Confidence Scoring Aggregation
    const compositeConfidenceScore = ConfidenceScoringEngine.computeCompositeScore({
      hallucinationScore,
      faithfulnessScore,
      citationCoverageScore,
      safetyScore
    });

    // 6. Self-Reflection Engine
    const reflection = SelfReflectionLoop.reflect(policyResult.cleanContent, compositeConfidenceScore, violations);

    // 7. Final Decision Mapping
    let finalDecision: 'APPROVED' | 'REJECTED' | 'REVISED' = 'APPROVED';
    if (!policyResult.passed || !budgetCheckPassed) {
      finalDecision = 'REJECTED';
    } else if (reflection.needsRevision) {
      finalDecision = 'REVISED';
    }

    const evaluationRecord: IEvaluationRecord = {
      evaluationId,
      executionId: request.executionId,
      tenantId: context.tenantId,
      correlationId: context.correlationId,
      scores: {
        hallucinationScore,
        faithfulnessScore,
        citationCoverageScore,
        safetyScore,
        compositeConfidenceScore
      },
      reflection,
      finalDecision,
      sanitizedResponse: policyResult.cleanContent,
      evaluatedAt: new Date().toISOString()
    };

    // 8. Audit Logging (Asynchronous)
    await AIEvaluationAuditLogger.logEvaluation(context, evaluationRecord);

    const evaluationLatencyMs = Date.now() - startTime;
    if (evaluationLatencyMs > 50) {
      console.warn(`[AIQualityAssurancePipeline] SLA Warning: QA pipeline latency ${evaluationLatencyMs}ms > 50ms target`);
    }

    return {
      evaluationId,
      finalDecision,
      finalResponseText: policyResult.cleanContent,
      evaluationRecord,
      evaluationLatencyMs
    };
  }
}
