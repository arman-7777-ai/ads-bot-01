import { SpecialistAgentRole } from './agent-registry.js';
import { MetaOSError } from '@metaos/core';

export interface IDAGStepNode {
  stepId: string;
  assignedRole: SpecialistAgentRole;
  taskDescription: string;
  dependsOnStepIds: string[]; // Sequential dependencies
  executionType: 'PARALLEL' | 'SEQUENTIAL';
}

export interface IPlannerExecutionGraph {
  graphId: string;
  userObjective: string;
  stepNodes: IDAGStepNode[];
  planningLatencyMs: number;
}

/**
 * Task Planner & Execution DAG Graph Generator (< 30ms target SLA)
 */
export class TaskPlanner {
  public static decomposeObjective(userObjective: string): IPlannerExecutionGraph {
    const startTime = Date.now();
    if (!userObjective) {
      throw new MetaOSError('Task Planner Error: Empty user objective', 'EMPTY_OBJECTIVE', 400);
    }

    const graphId = `dag_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // Deterministic task decomposition into DAG nodes
    const stepNodes: IDAGStepNode[] = [
      {
        stepId: 'step_1_audit_margin',
        assignedRole: 'ANALYST',
        taskDescription: 'Compute net contribution margin and blended ROAS',
        dependsOnStepIds: [],
        executionType: 'PARALLEL'
      },
      {
        stepId: 'step_2_audit_creative',
        assignedRole: 'CREATIVE_AUDITOR',
        taskDescription: 'Inspect ad keyframes for visual contrast and fatigue',
        dependsOnStepIds: [],
        executionType: 'PARALLEL'
      },
      {
        stepId: 'step_3_verify_policy',
        assignedRole: 'COMPLIANCE',
        taskDescription: 'Verify Meta Advertising Policy compliance',
        dependsOnStepIds: ['step_2_audit_creative'],
        executionType: 'SEQUENTIAL'
      },
      {
        stepId: 'step_4_scale_campaign',
        assignedRole: 'MEDIA_BUYER',
        taskDescription: 'Formulate ad set budget scaling proposal',
        dependsOnStepIds: ['step_1_audit_margin', 'step_3_verify_policy'],
        executionType: 'SEQUENTIAL'
      }
    ];

    const planningLatencyMs = Date.now() - startTime;
    if (planningLatencyMs > 30) {
      console.warn(`[TaskPlanner] SLA Warning: Planning latency ${planningLatencyMs}ms > 30ms target`);
    }

    return {
      graphId,
      userObjective,
      stepNodes,
      planningLatencyMs
    };
  }
}
