import { MetaOSError } from '@metaos/core';

export interface IFinancialMetricsInput {
  metaAdSpend: number;
  shopifyRevenue: number;
  shopifyCOGS: number;
  ordersCount: number;
  newCustomersCount: number;
  totalCustomersCount: number;
}

export interface ICalculatedFinancialMetrics {
  blendedROAS: number; // Shopify Revenue / Meta Ad Spend
  netContributionMargin: number; // Shopify Revenue - (Shopify COGS + Meta Ad Spend)
  netContributionMarginPct: number; // Net Margin / Shopify Revenue
  mer: number; // Marketing Efficiency Ratio (Shopify Revenue / Meta Spend)
  cpa: number; // Meta Ad Spend / Orders Count
  cac: number; // Meta Ad Spend / New Customers Count
  aov: number; // Average Order Value (Shopify Revenue / Orders Count)
  ltvEstimate: number; // Estimated Customer Lifetime Value
}

/**
 * Profit Engine & Financial Metrics Calculator
 */
export class MetricsCalculator {
  public static computeMetrics(input: IFinancialMetricsInput): ICalculatedFinancialMetrics {
    if (input.metaAdSpend < 0 || input.shopifyRevenue < 0 || input.shopifyCOGS < 0) {
      throw new MetaOSError('Metrics Calculator Error: Spend and revenue figures cannot be negative', 'INVALID_FINANCIAL_INPUT', 400);
    }

    const spend = input.metaAdSpend || 1; // Prevent division by zero
    const orders = input.ordersCount || 1;
    const newCustomers = input.newCustomersCount || 1;
    const revenue = input.shopifyRevenue;

    const blendedROAS = parseFloat((revenue / spend).toFixed(2));
    const netContributionMargin = parseFloat((revenue - (input.shopifyCOGS + input.metaAdSpend)).toFixed(2));
    const netContributionMarginPct = revenue > 0 ? parseFloat(((netContributionMargin / revenue) * 100).toFixed(2)) : 0;
    const mer = blendedROAS;
    const cpa = parseFloat((input.metaAdSpend / orders).toFixed(2));
    const cac = parseFloat((input.metaAdSpend / newCustomers).toFixed(2));
    const aov = parseFloat((revenue / orders).toFixed(2));
    const ltvEstimate = parseFloat((aov * 2.8).toFixed(2)); // Standard 2.8x purchase frequency LTV model

    return {
      blendedROAS,
      netContributionMargin,
      netContributionMarginPct,
      mer,
      cpa,
      cac,
      aov,
      ltvEstimate
    };
  }
}
