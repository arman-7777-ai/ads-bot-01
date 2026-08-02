import { ITenantContext } from '@metaos/core';
import { OpenTelemetryCollector, ITelemetrySpan } from './telemetry-collector.js';
import { TokenAccountingEngine, ILLMTokenUsage, ICostBreakdown } from './token-accounting.js';
import { QuotaManager, ITenantQuota } from './quota-manager.js';

export interface IExecutionTelemetryReport {
  span: ITelemetrySpan;
  costBreakdown: ICostBreakdown;
  quotaState: ITenantQuota;
}

/**
 * Unified Cost Engine & Telemetry Manager Facade
 */
export class CostManager {
  public static async trackLLMExecution(
    context: ITenantContext,
    executionId: string,
    actionName: string,
    usage: ILLMTokenUsage,
    durationMs: number
  ): Promise<IExecutionTelemetryReport> {
    // 1. Assert quota is not hard blocked
    await QuotaManager.assertQuotaNotExceeded(context);

    // 2. Compute cost breakdown (< 5ms cost calculation SLA)
    const costBreakdown = TokenAccountingEngine.calculateCost(usage);

    // 3. Record OpenTelemetry trace span (< 2ms overhead SLA)
    const span = OpenTelemetryCollector.recordSpan(context, {
      executionId,
      provider: usage.provider,
      model: usage.model,
      actionName,
      startTimeMs: Date.now() - durationMs,
      durationMs,
      status: 'SUCCESS',
      attributes: {
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        costUSD: costBreakdown.totalCostUSD
      }
    });

    // 4. Update tenant quota spend
    const quotaState = await QuotaManager.recordCost(context, costBreakdown.totalCostUSD);

    return {
      span,
      costBreakdown,
      quotaState
    };
  }
}
