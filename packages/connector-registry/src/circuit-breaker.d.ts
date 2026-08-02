export type CircuitBreakerState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';
export interface ICircuitBreakerOptions {
    failureThreshold: number;
    resetTimeoutMs: number;
}
/**
 * Circuit Breaker pattern implementation for external API connectors
 */
export declare class CircuitBreaker {
    private serviceName;
    private failureThreshold;
    private resetTimeoutMs;
    private state;
    private failureCount;
    private lastStateChangeTimestamp;
    constructor(serviceName: string, options?: ICircuitBreakerOptions);
    getState(): CircuitBreakerState;
    execute<T>(fn: () => Promise<T>): Promise<T>;
    private onSuccess;
    private onFailure;
}
//# sourceMappingURL=circuit-breaker.d.ts.map