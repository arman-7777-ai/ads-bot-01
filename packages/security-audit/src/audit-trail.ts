import { ITenantContext, MetaOSError } from '@metaos/core';

export type SecurityEventType =
  | 'AUTH_LOGIN'
  | 'AUTH_FAILURE'
  | 'CONFIG_CHANGE'
  | 'CONNECTOR_ACCESS'
  | 'WORKFLOW_EXECUTION'
  | 'AI_DISPATCH'
  | 'ADMIN_ACTION';

export interface IAuditEventRecord {
  auditId: string;
  tenantId: string;
  userId: string;
  correlationId: string;
  eventType: SecurityEventType;
  action: string;
  resource: string;
  previousState?: Record<string, unknown>;
  newState?: Record<string, unknown>;
  timestamp: string;
  riskScore: number; // 0.0 to 1.0
  metadata?: Record<string, unknown>;
}

/**
 * Immutable Security Audit Trail Store (< 5ms write latency SLA)
 */
export class ImmutableAuditTrailStore {
  private static events: IAuditEventRecord[] = [];

  public static async recordEvent(
    context: ITenantContext,
    event: Omit<IAuditEventRecord, 'auditId' | 'tenantId' | 'userId' | 'correlationId' | 'timestamp'>
  ): Promise<IAuditEventRecord> {
    const startTime = Date.now();

    if (!context || !context.tenantId) {
      throw new MetaOSError('Audit Trail Error: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }

    const auditId = `aud_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const timestamp = new Date().toISOString();

    const record: IAuditEventRecord = Object.freeze({
      auditId,
      tenantId: context.tenantId,
      userId: context.userId,
      correlationId: context.correlationId,
      timestamp,
      ...event
    });

    this.events.push(record);

    const writeLatencyMs = Date.now() - startTime;
    if (writeLatencyMs > 5) {
      console.warn(`[ImmutableAuditTrailStore] SLA Warning: Audit write latency ${writeLatencyMs}ms > 5ms target`);
    }

    return record;
  }

  public static getEventsForTenant(tenantId: string): IAuditEventRecord[] {
    return this.events.filter((e) => e.tenantId === tenantId);
  }

  public static clearEvents(): void {
    this.events = [];
  }
}
