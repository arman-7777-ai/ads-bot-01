import { CircuitBreakerOpenError } from '@metaos/core';
/**
 * Circuit Breaker pattern implementation for external API connectors
 */
export class CircuitBreaker {
    serviceName;
    failureThreshold;
    resetTimeoutMs;
    state = 'CLOSED';
    failureCount = 0;
    lastStateChangeTimestamp = Date.now();
    constructor(serviceName, options = { failureThreshold: 5, resetTimeoutMs: 30000 }) {
        this.serviceName = serviceName;
        this.failureThreshold = options.failureThreshold;
        this.resetTimeoutMs = options.resetTimeoutMs;
    }
    getState() {
        if (this.state === 'OPEN') {
            if (Date.now() - this.lastStateChangeTimestamp >= this.resetTimeoutMs) {
                this.state = 'HALF_OPEN';
                this.lastStateChangeTimestamp = Date.now();
            }
        }
        return this.state;
    }
    async execute(fn) {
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
        }
        catch (error) {
            this.onFailure();
            throw error;
        }
    }
    onSuccess() {
        this.failureCount = 0;
        this.state = 'CLOSED';
    }
    onFailure() {
        this.failureCount++;
        if (this.failureCount >= this.failureThreshold) {
            this.state = 'OPEN';
            this.lastStateChangeTimestamp = Date.now();
        }
    }
}
//# sourceMappingURL=circuit-breaker.js.map