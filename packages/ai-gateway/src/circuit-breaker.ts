import { MetaOSError } from '@metaos/core';

export type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export interface ICircuitBreakerOptions {
  failureThreshold?: number;
  recoveryWindowMs?: number;
}

/**
 * Production Provider Circuit Breaker State Machine
 */
export class ProviderCircuitBreaker {
  private state: CircuitState = 'CLOSED';
  private failureCount: number = 0;
  private lastFailureTime: number = 0;
  private readonly failureThreshold: number;
  private readonly recoveryWindowMs: number;

  constructor(options?: ICircuitBreakerOptions) {
    this.failureThreshold = options?.failureThreshold ?? 3;
    this.recoveryWindowMs = options?.recoveryWindowMs ?? 10000; // 10s cooling window
  }

  public getState(): CircuitState {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastFailureTime > this.recoveryWindowMs) {
        this.state = 'HALF_OPEN';
      }
    }
    return this.state;
  }

  public canExecute(): boolean {
    const currentState = this.getState();
    return currentState !== 'OPEN';
  }

  public recordSuccess(): void {
    this.failureCount = 0;
    this.state = 'CLOSED';
  }

  public recordFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();

    if (this.failureCount >= this.failureThreshold) {
      this.state = 'OPEN';
    }
  }

  public reset(): void {
    this.state = 'CLOSED';
    this.failureCount = 0;
    this.lastFailureTime = 0;
  }

  public assertCanExecute(providerId: string): void {
    if (!this.canExecute()) {
      throw new MetaOSError(
        `Provider Circuit Breaker Error: Circuit for provider '${providerId}' is OPEN due to repeated failures`,
        'CIRCUIT_BREAKER_OPEN',
        503,
        { providerId, state: this.state, recoveryWindowMs: this.recoveryWindowMs }
      );
    }
  }
}
