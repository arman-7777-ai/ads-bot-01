/**
 * METAOS Custom Typed Error Hierarchy
 * Standardized error classes for system-wide error propagation and telemetry logging.
 */
export class MetaOSError extends Error {
    code;
    statusCode;
    details;
    constructor(message, code = 'INTERNAL_SYSTEM_ERROR', statusCode = 500, details) {
        super(message);
        this.name = this.constructor.name;
        this.code = code;
        this.statusCode = statusCode;
        this.details = details;
        Object.setPrototypeOf(this, new.target.prototype);
    }
}
export class AuthenticationError extends MetaOSError {
    constructor(message = 'Authentication failed or missing token', details) {
        super(message, 'AUTHENTICATION_ERROR', 401, details);
    }
}
export class AuthorizationError extends MetaOSError {
    constructor(message = 'Insufficient permissions for this organization resource', details) {
        super(message, 'AUTHORIZATION_ERROR', 403, details);
    }
}
export class NotFoundError extends MetaOSError {
    constructor(message = 'Requested entity not found', details) {
        super(message, 'NOT_FOUND_ERROR', 404, details);
    }
}
export class ValidationError extends MetaOSError {
    constructor(message = 'Input validation failed', details) {
        super(message, 'VALIDATION_ERROR', 400, details);
    }
}
export class SafetyGuardrailError extends MetaOSError {
    constructor(message = 'Action blocked by AI Safety Interceptor & Guardrails', details) {
        super(message, 'SAFETY_GUARDRAIL_BLOCKED', 422, details);
    }
}
export class ConnectorRateLimitError extends MetaOSError {
    retryAfterSeconds;
    constructor(provider, retryAfterSeconds = 60, details) {
        super(`Rate limit exceeded for provider API: ${provider}`, 'CONNECTOR_RATE_LIMIT_EXCEEDED', 429, details);
        this.retryAfterSeconds = retryAfterSeconds;
    }
}
export class CircuitBreakerOpenError extends MetaOSError {
    constructor(serviceName, details) {
        super(`Circuit breaker is OPEN for service: ${serviceName}`, 'CIRCUIT_BREAKER_OPEN', 503, details);
    }
}
//# sourceMappingURL=errors.js.map