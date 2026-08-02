import { ITenantContext, MetaOSError } from '@metaos/core';
import { IProviderAdapter, IProviderRequest, IProviderResponse, ProviderCategory } from './provider-adapter.js';
import { ProviderRegistry } from './provider-registry.js';

export interface IProviderSelectionOptions {
  preferredProviderId?: string;
  maxRetries?: number;
}

/**
 * Provider Mesh Selection & Automatic Failover Engine
 */
export class ProviderSelectionEngine {
  public static async executeWithFallback<T = unknown>(
    context: ITenantContext,
    request: IProviderRequest,
    options?: IProviderSelectionOptions
  ): Promise<IProviderResponse<T>> {
    const registry = ProviderRegistry.getInstance();
    const preferredId = options?.preferredProviderId || process.env.AI_PROVIDER || 'openai';

    // 1. Collect Candidate Providers by Category
    const candidates = registry.findProvidersByCategory(request.category);
    if (candidates.length === 0) {
      throw new MetaOSError(
        `Provider Selection Error: No registered providers support category '${request.category}'`,
        'UNSUPPORTED_PROVIDER_CAPABILITY',
        400
      );
    }

    // Sort: preferred provider first, followed by others, ensuring local fallback is last
    const sortedCandidates = [...candidates].sort((a, b) => {
      if (a.providerId === preferredId) return -1;
      if (b.providerId === preferredId) return 1;
      if (a.providerId === 'local_fallback') return 1;
      if (b.providerId === 'local_fallback') return -1;
      return 0;
    });

    let lastError: Error | null = null;

    // 2. Iterate Candidate Pipeline with Circuit Breaker Checks
    for (const provider of sortedCandidates) {
      const cb = registry.getCircuitBreaker(provider.providerId);

      if (!cb.canExecute()) {
        continue; // Skip provider if circuit is open
      }

      try {
        const isHealthy = await provider.isHealthy();
        if (!isHealthy && provider.providerId !== 'local_fallback') {
          continue; // Skip unhealthy network providers
        }

        const response = await provider.execute<T>(context, request);
        cb.recordSuccess();
        return response;
      } catch (err: any) {
        lastError = err;
        cb.recordFailure();
        // Continue to fallback provider
      }
    }

    // If all providers failed, execute local fallback provider as safety net
    try {
      const fallback = registry.getProvider('local_fallback');
      return await fallback.execute<T>(context, request);
    } catch {
      throw new MetaOSError(
        `Provider Mesh Execution Failure: All providers for category '${request.category}' failed. Last error: ${lastError?.message}`,
        'PROVIDER_MESH_FAILURE',
        503
      );
    }
  }
}
