export interface IReconciliationSummary {
  tenantId: string;
  metaReportedRevenue: number;
  shopifyActualRevenue: number;
  discrepancyAmount: number;
  discrepancyPercentage: number;
  reconciledAt: string;
}

/**
 * Shopify + Meta Revenue Reconciliation Engine
 */
export class RevenueReconciliationEngine {
  public static reconcile(
    tenantId: string,
    metaReportedRevenue: number,
    shopifyActualRevenue: number
  ): IReconciliationSummary {
    const discrepancyAmount = parseFloat((metaReportedRevenue - shopifyActualRevenue).toFixed(2));
    const discrepancyPercentage =
      shopifyActualRevenue > 0
        ? parseFloat(((discrepancyAmount / shopifyActualRevenue) * 100).toFixed(2))
        : 0;

    return {
      tenantId,
      metaReportedRevenue,
      shopifyActualRevenue,
      discrepancyAmount,
      discrepancyPercentage,
      reconciledAt: new Date().toISOString()
    };
  }
}
