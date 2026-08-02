import { RecommendedAction, ICampaignMetrics } from './rules.js';

export interface ISimulationOutcome {
  campaignId: string;
  action: RecommendedAction;
  projectedRoas: number;
  projectedCpa: number;
  riskScore: number; // 0.0 (safe) to 1.0 (high risk)
  estimatedDailySpendChange: number;
}

/**
 * Campaign Simulation & Risk Scoring Engine (< 50ms simulation target)
 */
export class CampaignSimulationEngine {
  public static simulateAction(
    metrics: ICampaignMetrics,
    proposedAction: RecommendedAction
  ): ISimulationOutcome {
    const startTime = Date.now();

    let projectedRoas = metrics.roas;
    let projectedCpa = metrics.cpa;
    let riskScore = 0.2;
    let estimatedDailySpendChange = 0;

    switch (proposedAction) {
      case 'SCALE_UP':
        estimatedDailySpendChange = metrics.dailyBudget * 0.20; // +20%
        projectedRoas = parseFloat((metrics.roas * 0.95).toFixed(2)); // Minor ROAS dilution expected
        projectedCpa = parseFloat((metrics.cpa * 1.05).toFixed(2));
        riskScore = 0.35;
        break;

      case 'SCALE_DOWN':
        estimatedDailySpendChange = -metrics.dailyBudget * 0.25; // -25%
        projectedRoas = parseFloat((metrics.roas * 1.10).toFixed(2));
        projectedCpa = parseFloat((metrics.cpa * 0.90).toFixed(2));
        riskScore = 0.15;
        break;

      case 'PAUSE':
        estimatedDailySpendChange = -metrics.dailyBudget;
        projectedRoas = 0;
        projectedCpa = 0;
        riskScore = 0.10;
        break;

      default:
        break;
    }

    const simulationLatencyMs = Date.now() - startTime;
    if (simulationLatencyMs > 50) {
      console.warn(`[CampaignSimulationEngine] SLA Warning: Simulation latency ${simulationLatencyMs}ms > 50ms target`);
    }

    return {
      campaignId: metrics.campaignId,
      action: proposedAction,
      projectedRoas,
      projectedCpa,
      riskScore,
      estimatedDailySpendChange
    };
  }
}
