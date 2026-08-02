/**
 * METAOS Universal Connector Platform Infrastructure Entry Point
 */
export interface IBaseConnector<TConfig = any, TAuth = any> {
    readonly connectorId: string;
    readonly connectorVersion: string;
    readonly providerName: string;
    initialize(tenantId: string, config: TConfig): Promise<void>;
    authenticate(authPayload: TAuth): Promise<{
        accessToken: string;
        expiresAt?: Date;
    }>;
    healthCheck(tenantId: string): Promise<{
        isHealthy: boolean;
        statusMessage: string;
    }>;
}
export * from './kms.js';
export * from './rate-limiter.js';
export * from './circuit-breaker.js';
export * from './retry-policy.js';
export * from './webhook-crypto.js';
export * from './http-client.js';
export * from './connector-manager.js';
//# sourceMappingURL=index.d.ts.map