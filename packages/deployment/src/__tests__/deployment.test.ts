import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { HealthCheckService } from '../health-check.js';
import { DatabaseBackupScheduler } from '../backup-manager.js';
import { DatadogSentryMonitoring } from '../monitoring.js';
import { ProductionDeploymentManager } from '../deployment-manager.js';
import { RedisCacheClient } from '@metaos/database';

describe('Enterprise Production Deployment & Operations Suite', () => {
  beforeEach(async () => {
    await RedisCacheClient.getInstance().connect();
  });

  it('HealthCheckService executes readiness probe under 50ms latency SLA', async () => {
    const health = await HealthCheckService.executeHealthCheck();

    assert.equal(health.version, '1.0.0');
    assert.equal(health.status, 'HEALTHY');
    assert.ok(health.latencyMs < 50, `Target < 50ms health probe SLA missed: ${health.latencyMs}ms`);
  });

  it('DatabaseBackupScheduler creates production database snapshot tarball', async () => {
    const backup = await DatabaseBackupScheduler.triggerProductionBackup('POSTGRESQL');

    assert.equal(backup.status, 'SUCCESS');
    assert.ok(backup.snapshotUrl.includes('s3://metaos-production-backups'));
  });

  it('DatadogSentryMonitoring captures exceptions and triggers incident alerts', () => {
    const alert = DatadogSentryMonitoring.triggerAlert('CRITICAL', 'API Gateway', 'High memory usage threshold exceeded');

    assert.equal(alert.severity, 'CRITICAL');
    assert.equal(DatadogSentryMonitoring.getAlerts().length, 1);
  });

  it('ProductionDeploymentManager executes complete pre-flight check end-to-end', async () => {
    const report = await ProductionDeploymentManager.executePreFlightDeploymentCheck();

    assert.equal(report.version, '1.0.0');
    assert.equal(report.environment, 'production');
    assert.equal(report.deploymentStatus, 'DEPLOYED_PRODUCTION_READY');
  });
});
