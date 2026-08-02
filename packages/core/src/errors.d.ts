/**
 * METAOS Custom Typed Error Hierarchy
 * Standardized error classes for system-wide error propagation and telemetry logging.
 */
export declare class MetaOSError extends Error {
    readonly code: string;
    readonly statusCode: number;
    readonly details?: Record<string, unknown>;
    constructor(message: string, code?: string, statusCode?: number, details?: Record<string, unknown>);
}
export declare class AuthenticationError extends MetaOSError {
    constructor(message?: string, details?: Record<string, unknown>);
}
export declare class AuthorizationError extends MetaOSError {
    constructor(message?: string, details?: Record<string, unknown>);
}
export declare class NotFoundError extends MetaOSError {
    constructor(message?: string, details?: Record<string, unknown>);
}
export declare class ValidationError extends MetaOSError {
    constructor(message?: string, details?: Record<string, unknown>);
}
export declare class SafetyGuardrailError extends MetaOSError {
    constructor(message?: string, details?: Record<string, unknown>);
}
export declare class ConnectorRateLimitError extends MetaOSError {
    readonly retryAfterSeconds: number;
    constructor(provider: string, retryAfterSeconds?: number, details?: Record<string, unknown>);
}
export declare class CircuitBreakerOpenError extends MetaOSError {
    constructor(serviceName: string, details?: Record<string, unknown>);
}
//# sourceMappingURL=errors.d.ts.map