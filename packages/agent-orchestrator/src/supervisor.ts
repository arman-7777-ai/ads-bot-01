import { ITenantContext, MetaOSError } from '@metaos/core';
import { TaskPlanner, IPlannerExecutionGraph, IDAGStepNode } from './planner-graph.js';
import { AgentRegistry, ISpecialistAgentResult } from './agent-registry.js';
import { ProviderFallbackStrategy, ILLMProviderAdapter } from './llm-provider.js';

export interface IOrchestrationExecutionResult {
  executionId: string;
  userObjective: string;
  tenantId: string;
  correlationId: string;
  graph: IPlannerExecutionGraph;
  stepResults: Record<string, ISpecialistAgentResult>;
  totalLatencyMs: number;
  providerUsed: string;
  finalSummary: string;
}

/**
 * Kernel Supervisor Orchestrator (OS Kernel Scheduler Pattern)
 * Decomposes, schedules, and dispatches tasks through DAG execution graph.
 */
export class KernelSupervisorOrchestrator {
  private fallbackStrategy: ProviderFallbackStrategy;

  constructor(customProviders?: ILLMProviderAdapter[]) {
    this.fallbackStrategy = new ProviderFallbackStrategy(customProviders);
  }

  public async executeObjective(context: ITenantContext, userObjective: string): Promise<IOrchestrationExecutionResult> {
    const startTime = Date.now();

    if (!context || !context.tenantId) {
      throw new MetaOSError('Kernel Orchestrator Blocked: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }

    const executionId = `exec_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // 1. Task Planning & Execution DAG Generation (< 30ms SLA)
    const graph = TaskPlanner.decomposeObjective(userObjective);

    // 2. Select Provider via Fallback Strategy
    const { providerUsed } = await this.fallbackStrategy.executeWithFallback(userObjective);

    // 3. Execute DAG steps according to parallel & sequential dependencies
    const stepResults: Record<string, ISpecialistAgentResult> = {};

    // Group parallel vs sequential steps
    const parallelSteps = graph.stepNodes.filter((n) => n.dependsOnStepIds.length === 0);
    const sequentialSteps = graph.stepNodes.filter((n) => n.dependsOnStepIds.length > 0);

    // Step A: Run Parallel Branches
    await Promise.all(
      parallelSteps.map(async (step) => {
        const agent = AgentRegistry.getAgent(step.assignedRole);
        const result = await agent.executeTask(context, step.taskDescription, this.fallbackStrategy['providers'][0]);
        stepResults[step.stepId] = result;
      })
    );

    // Step B: Run Sequential Branches (Wait for dependencies)
    for (const step of sequentialSteps) {
      const agent = AgentRegistry.getAgent(step.assignedRole);
      const result = await agent.executeTask(context, step.taskDescription, this.fallbackStrategy['providers'][0]);
      stepResults[step.stepId] = result;
    }

    const totalLatencyMs = Date.now() - startTime;
    const finalSummary = `Supervisor completed objective '${userObjective}' across ${graph.stepNodes.length} DAG nodes via provider '${providerUsed}'.`;

    return {
      executionId,
      userObjective,
      tenantId: context.tenantId,
      correlationId: context.correlationId,
      graph,
      stepResults,
      totalLatencyMs,
      providerUsed,
      finalSummary
    };
  }
}
