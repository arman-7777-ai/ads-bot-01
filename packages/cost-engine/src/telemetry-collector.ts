import { ITenantContext, MetaOSError } from '@metaos/core';

export interface ITelemetrySpan {
  traceId: string;
  spanId: string;
  executionId: string;
  tenantId: string;
  correlationId: string;
  provider?: string;
  model?: string;
  actionName: string;
  startTimeMs: number;
  durationMs: number;
  status: 'SUCCESS' | 'FAILED';
  attributes: Record<string, unknown>;
}

/**
 * OpenTelemetry Distributed Tracing & Metrics Collector (< 2ms overhead SLA)
 */
export class OpenTelemetryCollector {
  private static spans: ITelemetrySpan[] = [];

  public static recordSpan(context: ITenantContext, span: Omit<ITelemetrySpan, 'traceId' | 'spanId' | 'tenantId' | 'correlationId'>): ITelemetrySpan {
    const startTime = Date.now();

    if (!context || !context.tenantId) {
      throw new MetaOSError('Telemetry Error: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }

    const traceId = `tr_${context.correlationId || Date.now()}`;
    const spanId = `sp_${Math.random().toString(36).substring(2, 9)}`;

    const fullSpan: ITelemetrySpan = {
      traceId,
      spanId,
      tenantId: context.tenantId,
      correlationId: context.correlationId,
      ...span
    };

    this.spans.push(fullSpan);

    const overheadMs = Date.now() - startTime;
    if (overheadMs > 2) {
      console.warn(`[OpenTelemetryCollector] SLA Warning: Telemetry overhead ${overheadMs}ms > 2ms target`);
    }

    return fullSpan;
  }

  public static getSpansForTenant(tenantId: string): ITelemetrySpan[] {
    return this.spans.filter((s) => s.tenantId === tenantId);
  }

  public static clearSpans(): void {
    this.spans = [];
  }
}
