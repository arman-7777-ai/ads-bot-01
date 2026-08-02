import { ITenantContext, MetaOSError } from '@metaos/core';
import { WorkflowStateMachine, IWorkflowContext, WorkflowState } from './state-machine.js';
import { WorkflowCheckpointStore } from './checkpoint.js';

export interface IWorkflowCreateOptions {
  workflowName: string;
  version?: string;
  metadata?: Record<string, unknown>;
}

export interface IWorkflowExecutionSummary {
  workflowId: string;
  tenantId: string;
  finalState: WorkflowState;
  creationLatencyMs: number;
  historyLength: number;
}

/**
 * Distributed Workflow Engine Manager (< 20ms workflow creation SLA target)
 */
export class WorkflowManager {
  public static async createWorkflow(
    context: ITenantContext,
    options: IWorkflowCreateOptions
  ): Promise<{ workflowContext: IWorkflowContext; creationLatencyMs: number }> {
    const startTime = Date.now();

    if (!context || !context.tenantId) {
      throw new MetaOSError('Workflow Creation Blocked: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }

    const workflowId = `wf_${options.workflowName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now()}`;
    const executionId = `exec_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const initialContext: IWorkflowContext = {
      workflowId,
      workflowVersion: options.version || '1.0.0',
      executionId,
      tenantId: context.tenantId,
      correlationId: context.correlationId,
      currentState: 'PENDING',
      retryCount: 0,
      history: [
        {
          fromState: 'PENDING',
          toState: 'PENDING',
          timestamp: new Date().toISOString(),
          reason: `Workflow '${options.workflowName}' created`
        }
      ],
      metadata: options.metadata
    };

    // Save initial checkpoint
    await WorkflowCheckpointStore.saveCheckpoint(context, initialContext);

    const creationLatencyMs = Date.now() - startTime;
    if (creationLatencyMs > 20) {
      console.warn(`[WorkflowManager] SLA Warning: Creation latency ${creationLatencyMs}ms > 20ms target`);
    }

    return {
      workflowContext: initialContext,
      creationLatencyMs
    };
  }

  public static async transitionWorkflow(
    context: ITenantContext,
    workflowContext: IWorkflowContext,
    targetState: WorkflowState,
    reason?: string
  ): Promise<IWorkflowContext> {
    const updated = WorkflowStateMachine.transition(workflowContext, targetState, reason);
    await WorkflowCheckpointStore.saveCheckpoint(context, updated);
    return updated;
  }
}
