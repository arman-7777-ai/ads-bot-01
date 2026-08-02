import { ConnectorRateLimitError } from '@metaos/core';

export interface IRateLimiterOptions {
  capacity: number;
  refillRatePerSecond: number;
}

/**
 * Token Bucket Rate Limiter for External Connector API Clients
 */
export class TokenBucketRateLimiter {
  private capacity: number;
  private refillRate: number;
  private tokens: number;
  private lastRefillTimestamp: number;

  constructor(options: IRateLimiterOptions) {
    this.capacity = options.capacity;
    this.refillRate = options.refillRatePerSecond;
    this.tokens = options.capacity;
    this.lastRefillTimestamp = Date.now();
  }

  private refillTokens(): void {
    const now = Date.now();
    const elapsedSeconds = (now - this.lastRefillTimestamp) / 1000;
    const tokensToAdd = elapsedSeconds * this.refillRate;
    this.tokens = Math.min(this.capacity, this.tokens + tokensToAdd);
    this.lastRefillTimestamp = now;
  }

  /**
   * Attempts to consume N tokens. Throws ConnectorRateLimitError if tokens are insufficient.
   */
  public consume(providerName: string, tokensRequested: number = 1): void {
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

  public getAvailableTokens(): number {
    this.refillTokens();
    return this.tokens;
  }
}
