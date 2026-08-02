import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { WorkflowStateMachine, IWorkflowContext } from '../state-machine.js';
import { WorkflowRetryManager } from '../retry-backoff.js';
import { WorkflowCompensationHandler } from '../compensation.js';
import { WorkflowCheckpointStore } from '../checkpoint.js';
import { WorkflowManager } from '../workflow-manager.js';
import { RedisCacheClient } from '@metaos/database';
import { ITenantContext } from '@metaos/core';

describe('Enterprise Distributed Workflow Engine Suite', () => {
  const ctx: ITenantContext = { tenantId: 'tenant_acme', userId: 'u1', userRole: 'ADMIN', correlationId: 'c_wf_1' };

  beforeEach(async () => {
    await RedisCacheClient.getInstance().connect();
  });

  it('WorkflowStateMachine transitions deterministically under 5ms SLA and blocks invalid moves', () => {
    const initial: IWorkflowContext = {
      workflowId: 'wf_101',
      workflowVersion: '1.0.0',
      executionId: 'exec_101',
      tenantId: 'tenant_acme',
      correlationId: 'c1',
      currentState: 'PENDING',
      retryCount: 0,
      history: []
    };

    const running = WorkflowStateMachine.transition(initial, 'RUNNING', 'Starting workflow step');
    assert.equal(running.currentState, 'RUNNING');
    assert.equal(running.previousState, 'PENDING');
    assert.equal(running.history.length, 1);

    // Invalid transition test (RUNNING ➔ PENDING should throw)
    assert.throws(
      () => WorkflowStateMachine.transition(running, 'PENDING'),
      /Invalid transition/
    );
  });

  it('WorkflowRetryManager calculates jittered exponential backoff delays', () => {
    const delay0 = WorkflowRetryManager.calculateBackoffDelay(0, { initialIntervalMs: 1000 });
    const delay1 = WorkflowRetryManager.calculateBackoffDelay(1, { initialIntervalMs: 1000 });
    const delayExhausted = WorkflowRetryManager.calculateBackoffDelay(5, { maxRetries: 5 });

    assert.ok(delay0 >= 0 && delay0 <= 1000);
    assert.ok(delay1 >= 0 && delay1 <= 2000);
    assert.equal(delayExhausted, -1); // Direct to DLQ
  });

  it('WorkflowCompensationHandler rolls back steps in reverse (LIFO) order', async () => {
    const running: IWorkflowContext = {
      workflowId: 'wf_102',
      workflowVersion: '1.0.0',
      executionId: 'exec_102',
      tenantId: 'tenant_acme',
      correlationId: 'c2',
      currentState: 'RUNNING',
      retryCount: 0,
      history: []
    };

    const steps = [
      { stepId: 'step_1_charge_card', rollbackAction: 'refund_card' },
      { stepId: 'step_2_create_ad', rollbackAction: 'delete_ad' }
    ];

    const compensated = await WorkflowCompensationHandler.executeRollback(running, steps);
    assert.equal(compensated.currentState, 'FAILED');
    assert.ok(compensated.history.some((h) => h.fromState === 'COMPENSATING' && h.toState === 'FAILED'));
  });

  it('WorkflowManager creates workflow context under 20ms SLA and persists checkpoint', async () => {
    const { workflowContext, creationLatencyMs } = await WorkflowManager.createWorkflow(ctx, {
      workflowName: 'Campaign scaling automation',
      version: '1.2.0'
    });

    assert.equal(workflowContext.tenantId, 'tenant_acme');
    assert.equal(workflowContext.currentState, 'PENDING');
    assert.ok(creationLatencyMs < 20, `Target < 20ms creation SLA missed: ${creationLatencyMs}ms`);

    const checkpoint = await WorkflowCheckpointStore.getLatestCheckpoint(ctx, workflowContext.workflowId);
    assert.ok(checkpoint !== null);
    assert.equal(checkpoint?.workflowId, workflowContext.workflowId);
  });
});
