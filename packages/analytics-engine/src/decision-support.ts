import { ICalculatedFinancialMetrics } from './metrics-calculator.js';

export interface IBudgetRecommendation {
  tenantId: string;
  recommendedAction: 'INCREASE_BUDGET' | 'DECREASE_BUDGET' | 'MAINTAIN_BUDGET';
  suggestedDailyBudgetChangePct: number;
  projectedMonthlyRevenue: number;
  projectedMonthlyProfit: number;
  reasoning: string;
}

/**
 * Budget Recommendation & Decision Support Engine (< 100ms analytics generation SLA)
 */
export class BudgetRecommendationEngine {
  public static generateRecommendation(
    tenantId: string,
    currentDailyBudget: number,
    metrics: ICalculatedFinancialMetrics
  ): IBudgetRecommendation {
    const startTime = Date.now();

    let action: 'INCREASE_BUDGET' | 'DECREASE_BUDGET' | 'MAINTAIN_BUDGET' = 'MAINTAIN_BUDGET';
    let suggestedPct = 0;
    let reasoning = 'Financial performance stable; maintain current spend pacing.';

    if (metrics.blendedROAS >= 2.5 && metrics.netContributionMarginPct >= 20.0) {
      action = 'INCREASE_BUDGET';
      suggestedPct = 20.0;
      reasoning = `Strong Blended ROAS (${metrics.blendedROAS}) and Net Margin (${metrics.netContributionMarginPct}%) justify 20% budget scaling.`;
    } else if (metrics.blendedROAS < 1.2 || metrics.netContributionMargin < 0) {
      action = 'DECREASE_BUDGET';
      suggestedPct = -25.0;
      reasoning = `Low Blended ROAS (${metrics.blendedROAS}) or negative contribution margin triggers 25% budget reduction.`;
    }

    const projectedMonthlyRevenue = parseFloat((metrics.aov * 1500 * (1 + suggestedPct / 100)).toFixed(2));
    const projectedMonthlyProfit = parseFloat((projectedMonthlyRevenue * 0.25).toFixed(2));

    const generationLatencyMs = Date.now() - startTime;
    if (generationLatencyMs > 100) {
      console.warn(`[BudgetRecommendationEngine] SLA Warning: Analytics generation latency ${generationLatencyMs}ms > 100ms target`);
    }

    return {
      tenantId,
      recommendedAction: action,
      suggestedDailyBudgetChangePct: suggestedPct,
      projectedMonthlyRevenue,
      projectedMonthlyProfit,
      reasoning
    };
  }
}
