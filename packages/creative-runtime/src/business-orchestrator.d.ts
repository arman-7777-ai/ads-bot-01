import { IBusinessWorkflow, IBusinessWorkflowInput, IBusinessWorkflowResult, IBusinessAgent, IBusinessTool, IBusinessEvent, ICheckpointState, BusinessWorkflowStage } from './types.js';
export declare class WorkflowRegistry {
    private static instance;
    private workflows;
    private constructor();
    static getInstance(): WorkflowRegistry;
    registerWorkflow(workflow: IBusinessWorkflow): void;
    getWorkflow(name: string): IBusinessWorkflow | undefined;
    listWorkflows(): string[];
    private registerDefaultWorkflows;
}
export declare class AgentRegistry {
    private static instance;
    private agents;
    private constructor();
    static getInstance(): AgentRegistry;
    registerAgent(agent: IBusinessAgent): void;
    getAgent(id: string): IBusinessAgent | undefined;
    listAgents(): string[];
    private registerDefaultAgents;
}
export declare class ToolRegistry {
    private static instance;
    private tools;
    private constructor();
    static getInstance(): ToolRegistry;
    registerTool(tool: IBusinessTool): void;
    getTool(id: string): IBusinessTool | undefined;
    listTools(): string[];
    private registerDefaultTools;
}
type EventListener = (event: IBusinessEvent) => void;
export declare class BusinessEventBus {
    private static instance;
    private listeners;
    private eventHistory;
    private constructor();
    static getInstance(): BusinessEventBus;
    subscribe(listener: EventListener): () => void;
    emit(event: IBusinessEvent): void;
    getHistory(runId?: string): IBusinessEvent[];
}
export declare class CheckpointRecoveryManager {
    private static instance;
    private checkpoints;
    private constructor();
    static getInstance(): CheckpointRecoveryManager;
    saveCheckpoint(runId: string, workflowId: string, tenantId: string, lastCompletedStage: BusinessWorkflowStage, stageOutput: Record<string, unknown>): ICheckpointState;
    getCheckpoint(runId: string): ICheckpointState | undefined;
}
export declare class BusinessOrchestrator {
    private static instance;
    private workflowRegistry;
    private agentRegistry;
    private toolRegistry;
    private eventBus;
    private checkpointManager;
    private constructor();
    static getInstance(): BusinessOrchestrator;
    executeWorkflow(input: IBusinessWorkflowInput): Promise<IBusinessWorkflowResult>;
    getRegistrySummary(): {
        registeredWorkflows: string[];
        registeredAgents: string[];
        registeredTools: string[];
    };
    getEventHistory(runId?: string): IBusinessEvent[];
    getCheckpoint(runId: string): ICheckpointState | undefined;
}
export {};
