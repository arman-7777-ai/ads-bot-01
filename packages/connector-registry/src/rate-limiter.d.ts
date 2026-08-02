export interface IRateLimiterOptions {
    capacity: number;
    refillRatePerSecond: number;
}
/**
 * Token Bucket Rate Limiter for External Connector API Clients
 */
export declare class TokenBucketRateLimiter {
    private capacity;
    private refillRate;
    private tokens;
    private lastRefillTimestamp;
    constructor(options: IRateLimiterOptions);
    private refillTokens;
    /**
     * Attempts to consume N tokens. Throws ConnectorRateLimitError if tokens are insufficient.
     */
    consume(providerName: string, tokensRequested?: number): void;
    getAvailableTokens(): number;
}
//# sourceMappingURL=rate-limiter.d.ts.map