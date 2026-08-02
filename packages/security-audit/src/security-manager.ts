import { ITenantContext } from '@metaos/core';
import { ImmutableAuditTrailStore, IAuditEventRecord, SecurityEventType } from './audit-trail.js';
import { SecurityAnomalyDetector, ISecurityAnomalyAlert } from './anomaly-detector.js';

export interface ISecurityAuditReport {
  auditRecord: IAuditEventRecord;
  anomalyAlert: ISecurityAnomalyAlert | null;
  securityLatencyMs: number;
}

/**
 * Unified Security & Audit Platform Manager Facade
 */
export class SecurityAuditManager {
  public static async logSecurityEvent(
    context: ITenantContext,
    eventType: SecurityEventType,
    action: string,
    resource: string,
    riskScore: number = 0.1,
    failureCount: number = 0
  ): Promise<ISecurityAuditReport> {
    const startTime = Date.now();

    // 1. Record Immutable Audit Event Record (< 5ms write SLA)
    const auditRecord = await ImmutableAuditTrailStore.recordEvent(context, {
      eventType,
      action,
      resource,
      riskScore
    });

    // 2. Evaluate Security Anomaly (< 20ms evaluation SLA)
    const anomalyAlert = SecurityAnomalyDetector.evaluateActivity(context, failureCount);

    const securityLatencyMs = Date.now() - startTime;

    return {
      auditRecord,
      anomalyAlert,
      securityLatencyMs
    };
  }
}
