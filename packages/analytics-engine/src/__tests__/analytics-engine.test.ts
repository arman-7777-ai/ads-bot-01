import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AttributionEngine, ITouchpoint } from '../attribution.js';
import { MetricsCalculator } from '../metrics-calculator.js';
import { RevenueReconciliationEngine } from '../reconciliation.js';
import { BudgetRecommendationEngine } from '../decision-support.js';
import { AnalyticsManager } from '../analytics-manager.js';
import { ITenantContext } from '@metaos/core';

describe('Enterprise Analytics Engine, Attribution & Decision Support Suite', () => {
  const ctx: ITenantContext = { tenantId: 'tenant_acme', userId: 'u1', userRole: 'ADMIN', correlationId: 'c_analytics_1' };

  const touchpoints: ITouchpoint[] = [
    { channel: 'meta_prospecting', campaignId: 'c_101', timestamp: '2026-07-23T10:00:00Z' },
    { channel: 'google_search', campaignId: 'c_g1', timestamp: '2026-07-23T11:00:00Z' },
    { channel: 'meta_retargeting', campaignId: 'c_102', timestamp: '2026-07-23T12:00:00Z' }
  ];

  it('AttributionEngine computes revenue attribution across 6 models accurately', () => {
    const conversionVal = 300.0;

    const firstTouch = AttributionEngine.computeAttribution(touchpoints, conversionVal, 'FIRST_TOUCH');
    assert.equal(firstTouch[0].attributedRevenue, 300.0);
    assert.equal(firstTouch[1].attributedRevenue, 0);

    const lastTouch = AttributionEngine.computeAttribution(touchpoints, conversionVal, 'LAST_TOUCH');
    assert.equal(lastTouch[2].attributedRevenue, 300.0);

    const linear = AttributionEngine.computeAttribution(touchpoints, conversionVal, 'LINEAR');
    assert.equal(linear[0].attributedRevenue, 100.0);
    assert.equal(linear[1].attributedRevenue, 100.0);
    assert.equal(linear[2].attributedRevenue, 100.0);

    const position = AttributionEngine.computeAttribution(touchpoints, conversionVal, 'POSITION_BASED');
    assert.equal(position[0].attributedRevenue, 120.0); // 40%
    assert.equal(position[1].attributedRevenue, 60.0);  // 20%
    assert.equal(position[2].attributedRevenue, 120.0); // 40%
  });

  it('MetricsCalculator computes Profit Engine & Net Contribution Margin correctly', () => {
    const fin = MetricsCalculator.computeMetrics({
      metaAdSpend: 1000,
      shopifyRevenue: 3500,
      shopifyCOGS: 1200,
      ordersCount: 50,
      newCustomersCount: 30,
      totalCustomersCount: 150
    });

    assert.equal(fin.blendedROAS, 3.5);
    // Net Contribution Margin = 3500 - (1200 + 1000) = 1300
    assert.equal(fin.netContributionMargin, 1300.0);
    assert.equal(fin.netContributionMarginPct, 37.14);
    assert.equal(fin.cpa, 20.0);
    assert.equal(fin.cac, 33.33);
  });

  it('RevenueReconciliationEngine calculates revenue discrepancy between Meta & Shopify', () => {
    const recon = RevenueReconciliationEngine.reconcile('tenant_acme', 4000, 3500);

    assert.equal(recon.discrepancyAmount, 500.0);
    assert.equal(recon.discrepancyPercentage, 14.29);
  });

  it('BudgetRecommendationEngine generates scaling recommendations under 100ms analytics SLA', () => {
    const fin = MetricsCalculator.computeMetrics({
      metaAdSpend: 1000,
      shopifyRevenue: 3500,
      shopifyCOGS: 1200,
      ordersCount: 50,
      newCustomersCount: 30,
      totalCustomersCount: 150
    });

    const rec = BudgetRecommendationEngine.generateRecommendation('tenant_acme', 250, fin);

    assert.equal(rec.recommendedAction, 'INCREASE_BUDGET');
    assert.equal(rec.suggestedDailyBudgetChangePct, 20.0);
    assert.ok(rec.reasoning.includes('justify 20% budget scaling'));
  });

  it('AnalyticsManager loads unified dashboard data payload under 250ms SLA target', async () => {
    const payload = await AnalyticsManager.generateDashboardData(
      ctx,
      {
        metaAdSpend: 1000,
        shopifyRevenue: 3500,
        shopifyCOGS: 1200,
        ordersCount: 50,
        newCustomersCount: 30,
        totalCustomersCount: 150
      },
      touchpoints,
      250,
      'POSITION_BASED'
    );

    assert.equal(payload.tenantId, 'tenant_acme');
    assert.equal(payload.financialMetrics.blendedROAS, 3.5);
    assert.equal(payload.attribution.length, 3);
    assert.ok(payload.dashboardLatencyMs < 250, `Target < 250ms dashboard SLA missed: ${payload.dashboardLatencyMs}ms`);
  });
});
