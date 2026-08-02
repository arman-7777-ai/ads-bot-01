export interface IRetryOptions {
    maxRetries?: number;
    initialDelayMs?: number;
    maxDelayMs?: number;
    backoffFactor?: number;
}
/**
 * Exponential Backoff Retry Policy with Full Jitter
 */
export declare class RetryPolicy {
    static execute<T>(fn: () => Promise<T>, options?: IRetryOptions): Promise<T>;
}
//# sourceMappingURL=retry-policy.d.ts.map