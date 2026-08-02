export interface IRetryOptions {
  maxRetries?: number;
  initialIntervalMs?: number;
  maxIntervalMs?: number;
  backoffMultiplier?: number;
}

/**
 * Workflow Retry Manager with Exponential Backoff and Full Jitter
 */
export class WorkflowRetryManager {
  public static calculateBackoffDelay(currentRetryAttempt: number, options: IRetryOptions = {}): number {
    const maxRetries = options.maxRetries ?? 5;
    if (currentRetryAttempt >= maxRetries) {
      return -1; // Exhausted retries ➔ Dead Letter Queue
    }

    const initial = options.initialIntervalMs ?? 1000;
    const maxInterval = options.maxIntervalMs ?? 30000;
    const multiplier = options.backoffMultiplier ?? 2.0;

    const rawDelay = Math.min(maxInterval, initial * Math.pow(multiplier, currentRetryAttempt));
    // Full Jitter: random integer between 0 and rawDelay
    const jitteredDelay = Math.floor(Math.random() * rawDelay);

    return jitteredDelay;
  }
}
