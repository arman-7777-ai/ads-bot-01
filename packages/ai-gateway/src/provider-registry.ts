import { MetaOSError } from '@metaos/core';
import { IProviderAdapter, ProviderCategory, OpenAIProviderAdapter, LocalFallbackProviderAdapter } from './provider-adapter.js';
import { ProviderCircuitBreaker } from './circuit-breaker.js';

export interface IProviderRegistrationOptions {
  circuitBreakerThreshold?: number;
  recoveryWindowMs?: number;
}

/**
 * Production Provider Registry & Capability Matrix
 */
export class ProviderRegistry {
  private static instance: ProviderRegistry | null = null;
  private providers: Map<string, IProviderAdapter> = new Map();
  private circuitBreakers: Map<string, ProviderCircuitBreaker> = new Map();

  private constructor() {
    this.registerDefaultProviders();
  }

  public static getInstance(): ProviderRegistry {
    if (!ProviderRegistry.instance) {
      ProviderRegistry.instance = new ProviderRegistry();
    }
    return ProviderRegistry.instance;
  }

  private registerDefaultProviders(): void {
    this.registerProvider(new OpenAIProviderAdapter());
    this.registerProvider(new LocalFallbackProviderAdapter());
  }

  public registerProvider(provider: IProviderAdapter, options?: IProviderRegistrationOptions): void {
    this.providers.set(provider.providerId, provider);
    this.circuitBreakers.set(
      provider.providerId,
      new ProviderCircuitBreaker({
        failureThreshold: options?.circuitBreakerThreshold,
        recoveryWindowMs: options?.recoveryWindowMs
      })
    );
  }

  public getProvider(providerId: string): IProviderAdapter {
    const provider = this.providers.get(providerId);
    if (!provider) {
      throw new MetaOSError(`Provider Discovery Error: Provider '${providerId}' is not registered`, 'PROVIDER_NOT_FOUND', 404);
    }
    return provider;
  }

  public getCircuitBreaker(providerId: string): ProviderCircuitBreaker {
    let cb = this.circuitBreakers.get(providerId);
    if (!cb) {
      cb = new ProviderCircuitBreaker();
      this.circuitBreakers.set(providerId, cb);
    }
    return cb;
  }

  public findProvidersByCategory(category: ProviderCategory): IProviderAdapter[] {
    const matching: IProviderAdapter[] = [];
    for (const provider of this.providers.values()) {
      if (provider.supportedCategories.includes(category)) {
        matching.push(provider);
      }
    }
    return matching;
  }

  public clearRegistry(): void {
    this.providers.clear();
    this.circuitBreakers.clear();
    this.registerDefaultProviders();
  }
}
