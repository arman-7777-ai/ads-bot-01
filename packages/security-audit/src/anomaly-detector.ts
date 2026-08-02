import { ITenantContext } from '@metaos/core';

export interface ISecurityAnomalyAlert {
  tenantId: string;
  anomalyType: 'REPEATED_AUTH_FAILURES' | 'UNUSUAL_CONNECTOR_ACCESS' | 'PRIVILEGE_ESCALATION';
  riskScore: number; // 0.0 to 1.0
  description: string;
  detectedAt: string;
}

/**
 * Security Anomaly Detector (< 20ms evaluation SLA target)
 */
export class SecurityAnomalyDetector {
  public static evaluateActivity(
    context: ITenantContext,
    failureCount: number
  ): ISecurityAnomalyAlert | null {
    const startTime = Date.now();

    if (failureCount >= 5) {
      const evaluationLatencyMs = Date.now() - startTime;
      if (evaluationLatencyMs > 20) {
        console.warn(`[SecurityAnomalyDetector] SLA Warning: Anomaly evaluation latency ${evaluationLatencyMs}ms > 20ms target`);
      }

      return {
        tenantId: context.tenantId,
        anomalyType: 'REPEATED_AUTH_FAILURES',
        riskScore: 0.95,
        description: `Security Anomaly Alert: Detected ${failureCount} consecutive authentication failures`,
        detectedAt: new Date().toISOString()
      };
    }

    return null;
  }
}
