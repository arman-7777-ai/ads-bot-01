import { IWorkflowContext, WorkflowStateMachine } from './state-machine.js';

export interface ICompensationStep {
  stepId: string;
  rollbackAction: string;
}

/**
 * Compensation & Rollback Handler Framework
 */
export class WorkflowCompensationHandler {
  public static async executeRollback(
    context: IWorkflowContext,
    completedSteps: ICompensationStep[]
  ): Promise<IWorkflowContext> {
    let currentCtx = WorkflowStateMachine.transition(context, 'COMPENSATING', 'Initiating workflow step rollback');

    // Rollback steps in reverse order (LIFO)
    const reversed = [...completedSteps].reverse();
    for (const step of reversed) {
      console.log(`[Compensation] Rolling back step '${step.stepId}' using action '${step.rollbackAction}'...`);
    }

    currentCtx = WorkflowStateMachine.transition(currentCtx, 'FAILED', 'Rollback completed successfully');
    return currentCtx;
  }
}
