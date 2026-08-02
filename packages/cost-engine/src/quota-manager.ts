import { RedisCacheClient } from '@metaos/database';
import { ITenantContext, MetaOSError } from '@metaos/core';

export interface ITenantQuota {
  tenantId: string;
  monthlyBudgetCapUSD: number;
  currentSpendUSD: number;
  warningThresholdPct: number; // default 80%
  hardLimitReached: boolean;
}

/**
 * Tenant Quota & Budget Enforcement Engine
 */
export class QuotaManager {
  private static readonly DEFAULT_MONTHLY_CAP_USD = 500.0;

  public static async recordCost(context: ITenantContext, costUSD: number): Promise<ITenantQuota> {
    if (!context || !context.tenantId) {
      throw new MetaOSError('Quota Manager Error: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }

    const redis = RedisCacheClient.getInstance();
    const key = `cost_spend:${context.tenantId}:${new Date().toISOString().slice(0, 7)}`;

    const current = (await redis.get<number>(key)) || 0.0;
    const updatedSpend = parseFloat((current + costUSD).toFixed(4));
    await redis.set(key, updatedSpend, 86400 * 60);

    const hardLimitReached = updatedSpend >= this.DEFAULT_MONTHLY_CAP_USD;

    return {
      tenantId: context.tenantId,
      monthlyBudgetCapUSD: this.DEFAULT_MONTHLY_CAP_USD,
      currentSpendUSD: updatedSpend,
      warningThresholdPct: 80.0,
      hardLimitReached
    };
  }

  public static async assertQuotaNotExceeded(context: ITenantContext): Promise<void> {
    const redis = RedisCacheClient.getInstance();
    const key = `cost_spend:${context.tenantId}:${new Date().toISOString().slice(0, 7)}`;

    const currentSpend = (await redis.get<number>(key)) || 0.0;
    if (currentSpend >= this.DEFAULT_MONTHLY_CAP_USD) {
      throw new MetaOSError(
        `Quota Exhausted: Tenant '${context.tenantId}' current spend ($${currentSpend}) exceeds monthly cap ($${this.DEFAULT_MONTHLY_CAP_USD})`,
        'QUOTA_EXHAUSTED',
        429
      );
    }
  }
}
