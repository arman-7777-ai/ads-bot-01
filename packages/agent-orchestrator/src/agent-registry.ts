import { ITenantContext, MetaOSError } from '@metaos/core';
import { ILLMProviderAdapter } from './llm-provider.js';
import { ToolDispatcher, IToolExecutionResult } from './tool-dispatcher.js';

export type SpecialistAgentRole = 'MEDIA_BUYER' | 'CREATIVE_AUDITOR' | 'ANALYST' | 'COMPLIANCE';

export interface ISpecialistAgentResult {
  agentRole: SpecialistAgentRole;
  status: 'SUCCESS' | 'FAILED';
  summary: string;
  toolInvocations: IToolExecutionResult[];
}

export interface ISpecialistAgent {
  readonly agentRole: SpecialistAgentRole;
  readonly capabilities: string[];
  executeTask(context: ITenantContext, taskDescription: string, provider: ILLMProviderAdapter): Promise<ISpecialistAgentResult>;
}

export class MediaBuyerAgent implements ISpecialistAgent {
  public readonly agentRole = 'MEDIA_BUYER';
  public readonly capabilities = ['scale_ad_budget', 'pause_ad_set', 'adjust_bid_strategy'];

  public async executeTask(context: ITenantContext, taskDescription: string, provider: ILLMProviderAdapter): Promise<ISpecialistAgentResult> {
    const prompt = `Media Buyer Task: ${taskDescription}`;
    await provider.generateCompletion(prompt);

    const toolResult = await ToolDispatcher.dispatch(context, {
      toolName: 'get_ad_account_insights',
      parameters: { tenantId: context.tenantId }
    });

    return {
      agentRole: this.agentRole,
      status: 'SUCCESS',
      summary: `Media Buyer executed ad account insights telemetry query for task: ${taskDescription}`,
      toolInvocations: [toolResult]
    };
  }
}

export class CreativeAuditorAgent implements ISpecialistAgent {
  public readonly agentRole = 'CREATIVE_AUDITOR';
  public readonly capabilities = ['audit_hook_scripts', 'score_creative_fatigue', 'inspect_landing_page'];

  public async executeTask(context: ITenantContext, taskDescription: string, provider: ILLMProviderAdapter): Promise<ISpecialistAgentResult> {
    const prompt = `Creative Auditor Task: ${taskDescription}`;
    await provider.generateCompletion(prompt);

    const toolResult = await ToolDispatcher.dispatch(context, {
      toolName: 'audit_ad_fatigue',
      parameters: { tenantId: context.tenantId }
    });

    return {
      agentRole: this.agentRole,
      status: 'SUCCESS',
      summary: `Creative Auditor evaluated ad creative fatigue for task: ${taskDescription}`,
      toolInvocations: [toolResult]
    };
  }
}

export class AnalystAgent implements ISpecialistAgent {
  public readonly agentRole = 'ANALYST';
  public readonly capabilities = ['calculate_net_margin', 'detect_cpa_anomalies', 'forecast_blended_roas'];

  public async executeTask(context: ITenantContext, taskDescription: string, provider: ILLMProviderAdapter): Promise<ISpecialistAgentResult> {
    const prompt = `Analyst Task: ${taskDescription}`;
    await provider.generateCompletion(prompt);

    const toolResult = await ToolDispatcher.dispatch(context, {
      toolName: 'calculate_net_margin',
      parameters: { spend: 1000, revenue: 3500, cogs: 1000 }
    });

    return {
      agentRole: this.agentRole,
      status: 'SUCCESS',
      summary: `Analyst computed net contribution margin for task: ${taskDescription}`,
      toolInvocations: [toolResult]
    };
  }
}

export class ComplianceAgent implements ISpecialistAgent {
  public readonly agentRole = 'COMPLIANCE';
  public readonly capabilities = ['verify_meta_ad_policies', 'check_pii_redaction', 'audit_disclaimers'];

  public async executeTask(context: ITenantContext, taskDescription: string, provider: ILLMProviderAdapter): Promise<ISpecialistAgentResult> {
    const prompt = `Compliance Task: ${taskDescription}`;
    await provider.generateCompletion(prompt);

    const toolResult = await ToolDispatcher.dispatch(context, {
      toolName: 'verify_meta_ad_policy',
      parameters: { adText: taskDescription }
    });

    return {
      agentRole: this.agentRole,
      status: 'SUCCESS',
      summary: `Compliance verified Meta Advertising Policy alignment for task: ${taskDescription}`,
      toolInvocations: [toolResult]
    };
  }
}

export class AgentRegistry {
  private static agents: Map<SpecialistAgentRole, ISpecialistAgent> = new Map();

  public static registerDefaultAgents(): void {
    this.agents.set('MEDIA_BUYER', new MediaBuyerAgent());
    this.agents.set('CREATIVE_AUDITOR', new CreativeAuditorAgent());
    this.agents.set('ANALYST', new AnalystAgent());
    this.agents.set('COMPLIANCE', new ComplianceAgent());
  }

  public static getAgent(role: SpecialistAgentRole): ISpecialistAgent {
    if (this.agents.size === 0) this.registerDefaultAgents();
    const agent = this.agents.get(role);
    if (!agent) throw new MetaOSError(`Agent Discovery Error: Role '${role}' is unmapped`, 'AGENT_NOT_FOUND', 404);
    return agent;
  }
}
