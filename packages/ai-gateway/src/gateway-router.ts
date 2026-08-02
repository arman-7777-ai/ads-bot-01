import { ITenantContext, MetaOSError } from '@metaos/core';
import { ProviderSelectionEngine } from './selection-strategy.js';
import { IProviderRequest } from './provider-adapter.js';

export interface IAIGatewayRequest {
  model?: string;
  prompt: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  telemetry?: {
    storeUrl?: string;
    adAccountId?: string;
    shopifyConnected?: boolean;
    metaConnected?: boolean;
  };
}

export interface IAIGatewayResponse {
  providerUsed: string;
  model: string;
  completion: string;
  latencyMs: number;
}

/**
 * Unified AI Gateway Router abstracting Provider Mesh with automatic circuit-breaker failover
 */
export class AIGatewayRouter {
  public async complete(context: ITenantContext, request: IAIGatewayRequest): Promise<IAIGatewayResponse> {
    if (!context || !context.tenantId) {
      throw new MetaOSError('AI Gateway Error: Missing Tenant Context', 'UNAUTHORIZED', 401);
    }

    const providerReq: IProviderRequest = {
      category: 'LLM',
      model: request.model || 'gpt-4o',
      prompt: request.prompt,
      systemPrompt: request.systemPrompt,
      temperature: request.temperature,
      maxTokens: request.maxTokens
    };

    const res = await ProviderSelectionEngine.executeWithFallback<string>(context, providerReq);

    return {
      providerUsed: res.providerId,
      model: res.modelUsed,
      completion: String(res.output),
      latencyMs: res.latencyMs
    };
  }
}
