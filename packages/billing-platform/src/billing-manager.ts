import { ITenantContext } from '@metaos/core';

export interface IBillingPlan {
  planId: string;
  name: string;
  monthlyUSD: number;
  monthlyTokens: number;
}

export class BillingPlatformManager {
  private static plans: IBillingPlan[] = [
    { planId: 'free', name: 'Starter Free', monthlyUSD: 0, monthlyTokens: 100000 },
    { planId: 'pro', name: 'Growth Pro', monthlyUSD: 49, monthlyTokens: 1000000 },
    { planId: 'agency', name: 'Agency Enterprise', monthlyUSD: 199, monthlyTokens: 5000000 }
  ];

  public static getPlans(): IBillingPlan[] {
    return this.plans;
  }

  public static async getTenantSubscription(context: ITenantContext): Promise<{ tenantId: string; plan: IBillingPlan; status: string }> {
    return {
      tenantId: context.tenantId,
      plan: this.plans[0],
      status: 'ACTIVE'
    };
  }
}
