import { ITenantContext, MetaOSError } from '@metaos/core';
import { ICampaignMetrics, CampaignRuleEngine, IRuleEvaluationResult } from './rules.js';
import { CampaignSimulationEngine, ISimulationOutcome } from './simulator.js';
import { ScalingOperationsManager, IScalingProposal } from './scaling-manager.js';

export interface ICampaignPipelineResult {
  campaignId: string;
  tenantId: string;
  stage: 'STRATEGY' | 'BUDGETING' | 'EXECUTION' | 'OPTIMIZATION';
  ruleEvaluation: IRuleEvaluationResult;
  simulationOutcome: ISimulationOutcome;
  scalingProposal?: IScalingProposal;
  pipelineLatencyMs: number;
}

/**
 * 4-Stage Campaign Decision Pipeline
 * Data Collection ➔ Metrics Evaluation ➔ Rule Engine ➔ Simulation ➔ Risk Analysis ➔ Decision ➔ Safety Validation ➔ Execution ➔ Monitoring ➔ Optimization
 */
export class CampaignPipeline {
  public static async processCampaign(
    context: ITenantContext,
    metrics: ICampaignMetrics
  ): Promise<ICampaignPipelineResult> {
    const startTime = Date.now();

    if (!context || !context.tenantId) {
      throw new MetaOSError('Campaign Pipeline Blocked: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }

    // 1. Rule Engine Evaluation (< 10ms SLA)
    const ruleEvaluation = CampaignRuleEngine.evaluateMetrics(context.tenantId, metrics);

    // 2. Campaign Simulation & Risk Scoring (< 50ms SLA)
    const simulationOutcome = CampaignSimulationEngine.simulateAction(metrics, ruleEvaluation.recommendedAction);

    // 3. Safety Guard Validation & Scaling Proposal
    let scalingProposal: IScalingProposal | undefined;
    if (ruleEvaluation.recommendedAction === 'SCALE_UP') {
      scalingProposal = ScalingOperationsManager.proposeVerticalScaling(metrics.campaignId, metrics.dailyBudget, 20.0);
    }

    const pipelineLatencyMs = Date.now() - startTime;

    return {
      campaignId: metrics.campaignId,
      tenantId: context.tenantId,
      stage: 'OPTIMIZATION',
      ruleEvaluation,
      simulationOutcome,
      scalingProposal,
      pipelineLatencyMs
    };
  }
}
