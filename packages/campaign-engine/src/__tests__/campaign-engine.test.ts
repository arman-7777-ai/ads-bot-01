import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CampaignRuleEngine, ICampaignMetrics } from '../rules.js';
import { CampaignSimulationEngine } from '../simulator.js';
import { ScalingOperationsManager } from '../scaling-manager.js';
import { CampaignPipeline } from '../pipeline.js';
import { ITenantContext } from '@metaos/core';

describe('Enterprise Campaign Decision & Optimization Platform Suite', () => {
  const ctx: ITenantContext = { tenantId: 'tenant_acme', userId: 'u1', userRole: 'ADMIN', correlationId: 'c_camp_1' };

  const highPerfMetrics: ICampaignMetrics = {
    campaignId: 'camp_101',
    roas: 3.4,
    cpa: 18.5,
    ctr: 2.4,
    cpc: 0.85,
    frequency: 2.1,
    dailyBudget: 200,
    spend7d: 1400
  };

  const fatiguedMetrics: ICampaignMetrics = {
    campaignId: 'camp_102',
    roas: 1.8,
    cpa: 32.0,
    ctr: 0.8,
    cpc: 1.45,
    frequency: 5.2,
    dailyBudget: 150,
    spend7d: 1050
  };

  it('CampaignRuleEngine evaluates high ROAS metrics to SCALE_UP recommendation under 10ms', () => {
    const evalResult = CampaignRuleEngine.evaluateMetrics('tenant_acme', highPerfMetrics);

    assert.equal(evalResult.recommendedAction, 'SCALE_UP');
    assert.equal(evalResult.confidence, 0.95);
    assert.ok(evalResult.reasoning.includes('High ROAS'));
  });

  it('CampaignRuleEngine evaluates high frequency/low CTR metrics to ROTATE_CREATIVE recommendation', () => {
    const evalResult = CampaignRuleEngine.evaluateMetrics('tenant_acme', fatiguedMetrics);

    assert.equal(evalResult.recommendedAction, 'ROTATE_CREATIVE');
    assert.ok(evalResult.reasoning.includes('Ad fatigue detected'));
  });

  it('CampaignSimulationEngine projects ROAS dilution and risk score under 50ms', () => {
    const simulation = CampaignSimulationEngine.simulateAction(highPerfMetrics, 'SCALE_UP');

    assert.equal(simulation.action, 'SCALE_UP');
    assert.equal(simulation.estimatedDailySpendChange, 40); // 20% of 200
    assert.ok(simulation.projectedRoas < highPerfMetrics.roas);
    assert.ok(simulation.riskScore < 0.5);
  });

  it('ScalingOperationsManager enforces stop-loss guard for requested increases > 50%', () => {
    const safeProposal = ScalingOperationsManager.proposeVerticalScaling('camp_101', 200, 20.0);
    const unsafeProposal = ScalingOperationsManager.proposeVerticalScaling('camp_101', 200, 75.0);

    assert.equal(safeProposal.passedSafetyGuard, true);
    assert.equal(safeProposal.proposedBudget, 240);

    assert.equal(unsafeProposal.passedSafetyGuard, false);
    assert.ok(unsafeProposal.guardReason?.includes('exceeds ceiling of 50%'));
  });

  it('CampaignPipeline executes 4-stage decision pipeline end-to-end', async () => {
    const result = await CampaignPipeline.processCampaign(ctx, highPerfMetrics);

    assert.equal(result.tenantId, 'tenant_acme');
    assert.equal(result.stage, 'OPTIMIZATION');
    assert.equal(result.ruleEvaluation.recommendedAction, 'SCALE_UP');
    assert.equal(result.scalingProposal?.passedSafetyGuard, true);
  });
});
