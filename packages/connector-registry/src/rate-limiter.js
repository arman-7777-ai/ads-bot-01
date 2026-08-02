import { ConnectorRateLimitError } from '@metaos/core';
/**
 * Token Bucket Rate Limiter for External Connector API Clients
 */
export class TokenBucketRateLimiter {
    capacity;
    refillRate;
    tokens;
    lastRefillTimestamp;
    constructor(options) {
        this.capacity = options.capacity;
        this.refillRate = options.refillRatePerSecond;
        this.tokens = options.capacity;
        this.lastRefillTimestamp = Date.now();
    }
    refillTokens() {
        const now = Date.now();
        const elapsedSeconds = (now - this.lastRefillTimestamp) / 1000;
        const tokensToAdd = elapsedSeconds * this.refillRate;
        this.tokens = Math.min(this.capacity, this.tokens + tokensToAdd);
        this.lastRefillTimestamp = now;
    }
    /**
     * Attempts to consume N tokens. Throws ConnectorRateLimitError if tokens are insufficient.
     */
    consume(providerName, tokensRequested = 1) {
        this.refillTokens();
        if (this.tokens < tokensRequested) {
            const waitSeconds = Math.ceil((tokensRequested - this.tokens) / this.refillRate);
            throw new ConnectorRateLimitError(providerName, waitSeconds, {
                requestedTokens: tokensRequested,
                availableTokens: this.tokens,
                capacity: this.capacity
            });
        }
        this.tokens -= tokensRequested;
    }
    getAvailableTokens() {
        this.refillTokens();
        return this.tokens;
    }
}
//# sourceMappingURL=rate-limiter.js.map