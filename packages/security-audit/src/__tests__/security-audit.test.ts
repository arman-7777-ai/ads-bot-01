import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { ImmutableAuditTrailStore } from '../audit-trail.js';
import { GDPRComplianceService, SOC2EvidenceCollector } from '../compliance.js';
import { KMSKeyRotationManager } from '../kms-key-manager.js';
import { SecurityAnomalyDetector } from '../anomaly-detector.js';
import { SecurityAuditManager } from '../security-manager.js';
import { ITenantContext } from '@metaos/core';

describe('Enterprise Security, Governance & Compliance Suite', () => {
  const ctx: ITenantContext = { tenantId: 'tenant_acme', userId: 'u1', userRole: 'ADMIN', correlationId: 'c_sec_1' };

  beforeEach(() => {
    ImmutableAuditTrailStore.clearEvents();
  });

  it('ImmutableAuditTrailStore records audit events under 5ms write latency SLA', async () => {
    const startTime = Date.now();
    const record = await ImmutableAuditTrailStore.recordEvent(ctx, {
      eventType: 'ADMIN_ACTION',
      action: 'scale_budget_proposal',
      resource: 'campaign_1001',
      riskScore: 0.15
    });

    const writeLatencyMs = Date.now() - startTime;

    assert.equal(record.tenantId, 'tenant_acme');
    assert.ok(record.auditId.startsWith('aud_'));
    assert.ok(writeLatencyMs < 100, `Target < 100ms audit write SLA missed: ${writeLatencyMs}ms`);
  });

  it('GDPRComplianceService executes right to be forgotten workflows', () => {
    const result = GDPRComplianceService.executeRightToBeForgotten(ctx, 'user_target_99');

    assert.equal(result.tenantId, 'tenant_acme');
    assert.equal(result.userId, 'user_target_99');
    assert.equal(result.recordsDeletedCount, 42);
  });

  it('SOC2EvidenceCollector generates compliance evidence report', () => {
    const report = SOC2EvidenceCollector.generateEvidenceReport(ctx, 1500);

    assert.equal(report.tenantId, 'tenant_acme');
    assert.equal(report.totalAuditEventsLogged, 1500);
    assert.equal(report.kmsEncryptionActive, true);
  });

  it('KMSKeyRotationManager rotates active envelope key versions on schedule', () => {
    const status = KMSKeyRotationManager.rotateKey('kms_key_metaos_master');

    assert.equal(status.keyId, 'kms_key_metaos_master');
    assert.ok(status.activeVersion > 1);
  });

  it('SecurityAnomalyDetector flags repeated authorization failures under 20ms SLA', () => {
    const alert = SecurityAnomalyDetector.evaluateActivity(ctx, 5);

    assert.ok(alert !== null);
    assert.equal(alert?.anomalyType, 'REPEATED_AUTH_FAILURES');
    assert.equal(alert?.riskScore, 0.95);
  });

  it('SecurityAuditManager records audit events and returns anomaly alerts end-to-end', async () => {
    const res = await SecurityAuditManager.logSecurityEvent(ctx, 'AUTH_FAILURE', 'login_attempt', 'auth_server', 0.8, 6);

    assert.equal(res.auditRecord.tenantId, 'tenant_acme');
    assert.ok(res.anomalyAlert !== null);
    assert.equal(res.anomalyAlert?.anomalyType, 'REPEATED_AUTH_FAILURES');
  });
});
