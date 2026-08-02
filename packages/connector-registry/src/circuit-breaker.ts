import { CircuitBreakerOpenError } from '@metaos/core';

export type CircuitBreakerState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export interface ICircuitBreakerOptions {
  failureThreshold: number; // Max failures before OPEN
  resetTimeoutMs: number; // Time in OPEN state before HALF_OPEN
}

/**
 * Circuit Breaker pattern implementation for external API connectors
 */
export class CircuitBreaker {
  private serviceName: string;
  private failureThreshold: number;
  private resetTimeoutMs: number;
  private state: CircuitBreakerState = 'CLOSED';
  private failureCount: number = 0;
  private lastStateChangeTimestamp: number = Date.now();

  constructor(serviceName: string, options: ICircuitBreakerOptions = { failureThreshold: 5, resetTimeoutMs: 30000 }) {
    this.serviceName = serviceName;
    this.failureThreshold = options.failureThreshold;
    this.resetTimeoutMs = options.resetTimeoutMs;
  }

  public getState(): CircuitBreakerState {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastStateChangeTimestamp >= this.resetTimeoutMs) {
        this.state = 'HALF_OPEN';
        this.lastStateChangeTimestamp = Date.now();
      }
    }
    return this.state;
  }

  public async execute<T>(fn: () => Promise<T>): Promise<T> {
    const currentState = this.getState();

    if (currentState === 'OPEN') {
      throw new CircuitBreakerOpenError(this.serviceName, {
        state: this.state,
        failureCount: this.failureCount,
        resetTimeoutMs: this.resetTimeoutMs
      });
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess(): void {
    this.failureCount = 0;
    this.state = 'CLOSED';
  }

  private onFailure(): void {
    this.failureCount++;
    if (this.failureCount >= this.failureThreshold) {
      this.state = 'OPEN';
      this.lastStateChangeTimestamp = Date.now();
    }
  }
}
