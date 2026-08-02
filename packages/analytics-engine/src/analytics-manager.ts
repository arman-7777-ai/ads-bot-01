import { ITenantContext, MetaOSError } from '@metaos/core';
import { MetricsCalculator, IFinancialMetricsInput, ICalculatedFinancialMetrics } from './metrics-calculator.js';
import { AttributionEngine, ITouchpoint, IAttributionWeightResult, AttributionModelType } from './attribution.js';
import { RevenueReconciliationEngine, IReconciliationSummary } from './reconciliation.js';
import { BudgetRecommendationEngine, IBudgetRecommendation } from './decision-support.js';

export interface IDashboardPayload {
  tenantId: string;
  financialMetrics: ICalculatedFinancialMetrics;
  attribution: IAttributionWeightResult[];
  reconciliation: IReconciliationSummary;
  recommendation: IBudgetRecommendation;
  dashboardLatencyMs: number;
}

/**
 * Unified Analytics & Attribution Engine Manager Facade (< 250ms dashboard SLA target)
 */
export class AnalyticsManager {
  public static async generateDashboardData(
    context: ITenantContext,
    input: IFinancialMetricsInput,
    touchpoints: ITouchpoint[],
    currentDailyBudget: number,
    attributionModel: AttributionModelType = 'POSITION_BASED'
  ): Promise<IDashboardPayload> {
    const startTime = Date.now();

    if (!context || !context.tenantId) {
      throw new MetaOSError('Analytics Dashboard Blocked: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }

    // 1. Compute Financial & Profit Engine Metrics
    const financialMetrics = MetricsCalculator.computeMetrics(input);

    // 2. Compute Multi-Touch Attribution
    const attribution = AttributionEngine.computeAttribution(touchpoints, input.shopifyRevenue, attributionModel);

    // 3. Reconcile Shopify + Meta Revenue
    const reconciliation = RevenueReconciliationEngine.reconcile(context.tenantId, input.metaAdSpend * input.shopifyRevenue / (input.shopifyRevenue || 1), input.shopifyRevenue);

    // 4. Generate Decision Support & Budget Recommendations (< 100ms analytics generation)
    const recommendation = BudgetRecommendationEngine.generateRecommendation(context.tenantId, currentDailyBudget, financialMetrics);

    const dashboardLatencyMs = Date.now() - startTime;
    if (dashboardLatencyMs > 250) {
      console.warn(`[AnalyticsManager] SLA Warning: Dashboard load latency ${dashboardLatencyMs}ms > 250ms target`);
    }

    return {
      tenantId: context.tenantId,
      financialMetrics,
      attribution,
      reconciliation,
      recommendation,
      dashboardLatencyMs
    };
  }
}
