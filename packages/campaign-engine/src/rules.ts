import { MetaOSError } from '@metaos/core';

export interface ICampaignMetrics {
  campaignId: string;
  roas: number;
  cpa: number;
  ctr: number;
  cpc: number;
  frequency: number;
  dailyBudget: number;
  spend7d: number;
}

export type RecommendedAction = 'SCALE_UP' | 'SCALE_DOWN' | 'PAUSE' | 'MAINTAIN' | 'ROTATE_CREATIVE';

export interface IRuleEvaluationResult {
  ruleId: string;
  ruleVersion: string;
  campaignId: string;
  tenantId: string;
  recommendedAction: RecommendedAction;
  confidence: number;
  reasoning: string;
}

/**
 * Deterministic Campaign Rule Engine (< 10ms evaluation target)
 */
export class CampaignRuleEngine {
  public static evaluateMetrics(
    tenantId: string,
    metrics: ICampaignMetrics
  ): IRuleEvaluationResult {
    const startTime = Date.now();

    if (!tenantId) {
      throw new MetaOSError('Rule Engine Error: Missing tenantId', 'MISSING_TENANT', 400);
    }

    let action: RecommendedAction = 'MAINTAIN';
    let confidence = 0.85;
    let reasoning = 'Metrics within baseline threshold parameters.';

    // Rule 1: High ROAS (> 2.8) & Low CPA (< $25) ➔ Scale Up
    if (metrics.roas >= 2.8 && metrics.cpa <= 25.0) {
      action = 'SCALE_UP';
      confidence = 0.95;
      reasoning = `High ROAS (${metrics.roas}) and low CPA ($${metrics.cpa}) trigger 20% budget scaling recommendation.`;
    }
    // Rule 2: Low ROAS (< 1.2) or High CPA (> $50) ➔ Scale Down or Pause
    else if (metrics.roas < 1.2 || metrics.cpa > 50.0) {
      action = metrics.roas < 0.8 ? 'PAUSE' : 'SCALE_DOWN';
      confidence = 0.92;
      reasoning = `Low ROAS (${metrics.roas}) triggers ${action} action to prevent budget bleed.`;
    }
    // Rule 3: High Frequency (> 4.5) & Low CTR (< 1.0%) ➔ Creative Fatigue
    else if (metrics.frequency > 4.5 && metrics.ctr < 1.0) {
      action = 'ROTATE_CREATIVE';
      confidence = 0.90;
      reasoning = `Ad fatigue detected (Frequency: ${metrics.frequency}, CTR: ${metrics.ctr}%). Creative rotation required.`;
    }

    const evaluationLatencyMs = Date.now() - startTime;
    if (evaluationLatencyMs > 10) {
      console.warn(`[CampaignRuleEngine] SLA Warning: Rule evaluation latency ${evaluationLatencyMs}ms > 10ms target`);
    }

    return {
      ruleId: 'rule_core_v1',
      ruleVersion: '1.0.0',
      campaignId: metrics.campaignId,
      tenantId,
      recommendedAction: action,
      confidence,
      reasoning
    };
  }
}
