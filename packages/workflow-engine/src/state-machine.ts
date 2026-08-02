import { MetaOSError } from '@metaos/core';

export type WorkflowState =
  | 'PENDING'
  | 'RUNNING'
  | 'PAUSED'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED'
  | 'COMPENSATING';

export interface IStateTransitionRecord {
  fromState: WorkflowState;
  toState: WorkflowState;
  timestamp: string;
  reason?: string;
}

export interface IWorkflowContext {
  workflowId: string;
  workflowVersion: string;
  executionId: string;
  tenantId: string;
  correlationId: string;
  currentState: WorkflowState;
  previousState?: WorkflowState;
  retryCount: number;
  history: IStateTransitionRecord[];
  metadata?: Record<string, unknown>;
}

/**
 * Deterministic Workflow State Machine (< 5ms transition target)
 */
export class WorkflowStateMachine {
  private static readonly VALID_TRANSITIONS: Record<WorkflowState, WorkflowState[]> = {
    PENDING: ['RUNNING', 'CANCELLED'],
    RUNNING: ['PAUSED', 'COMPLETED', 'FAILED', 'CANCELLED', 'COMPENSATING'],
    PAUSED: ['RUNNING', 'CANCELLED'],
    COMPENSATING: ['FAILED', 'CANCELLED'],
    COMPLETED: [],
    FAILED: [],
    CANCELLED: []
  };

  public static transition(context: IWorkflowContext, targetState: WorkflowState, reason?: string): IWorkflowContext {
    const startTime = Date.now();

    const allowed = this.VALID_TRANSITIONS[context.currentState];
    if (!allowed || !allowed.includes(targetState)) {
      throw new MetaOSError(
        `State Transition Error: Invalid transition from '${context.currentState}' to '${targetState}'`,
        'INVALID_STATE_TRANSITION',
        400
      );
    }

    const record: IStateTransitionRecord = {
      fromState: context.currentState,
      toState: targetState,
      timestamp: new Date().toISOString(),
      reason
    };

    const updatedContext: IWorkflowContext = {
      ...context,
      previousState: context.currentState,
      currentState: targetState,
      history: [...context.history, record]
    };

    const latencyMs = Date.now() - startTime;
    if (latencyMs > 5) {
      console.warn(`[WorkflowStateMachine] SLA Warning: Transition latency ${latencyMs}ms > 5ms target`);
    }

    return updatedContext;
  }
}
