/**
 * Exponential Backoff Retry Policy with Full Jitter
 */
export class RetryPolicy {
    static async execute(fn, options = {}) {
        const maxRetries = options.maxRetries ?? 3;
        const initialDelayMs = options.initialDelayMs ?? 200;
        const maxDelayMs = options.maxDelayMs ?? 5000;
        const backoffFactor = options.backoffFactor ?? 2;
        let attempt = 0;
        let currentDelay = initialDelayMs;
        while (true) {
            try {
                return await fn();
            }
            catch (error) {
                attempt++;
                if (attempt > maxRetries) {
                    throw error;
                }
                // Exponential backoff + full jitter calculation
                const calculatedDelay = Math.min(maxDelayMs, currentDelay * Math.pow(backoffFactor, attempt - 1));
                const jitteredDelay = Math.floor(Math.random() * calculatedDelay);
                await new Promise((resolve) => setTimeout(resolve, jitteredDelay));
            }
        }
    }
}
//# sourceMappingURL=retry-policy.js.map