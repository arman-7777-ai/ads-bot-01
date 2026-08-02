/**
 * METAOS Custom Typed Error Hierarchy
 * Standardized error classes for system-wide error propagation and telemetry logging.
 */

export class MetaOSError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly details?: Record<string, unknown>;

  constructor(message: string, code: string = 'INTERNAL_SYSTEM_ERROR', statusCode: number = 500, details?: Record<string, unknown>) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class AuthenticationError extends MetaOSError {
  constructor(message: string = 'Authentication failed or missing token', details?: Record<string, unknown>) {
    super(message, 'AUTHENTICATION_ERROR', 401, details);
  }
}

export class AuthorizationError extends MetaOSError {
  constructor(message: string = 'Insufficient permissions for this organization resource', details?: Record<string, unknown>) {
    super(message, 'AUTHORIZATION_ERROR', 403, details);
  }
}

export class NotFoundError extends MetaOSError {
  constructor(message: string = 'Requested entity not found', details?: Record<string, unknown>) {
    super(message, 'NOT_FOUND_ERROR', 404, details);
  }
}

export class ValidationError extends MetaOSError {
  constructor(message: string = 'Input validation failed', details?: Record<string, unknown>) {
    super(message, 'VALIDATION_ERROR', 400, details);
  }
}

export class SafetyGuardrailError extends MetaOSError {
  constructor(message: string = 'Action blocked by AI Safety Interceptor & Guardrails', details?: Record<string, unknown>) {
    super(message, 'SAFETY_GUARDRAIL_BLOCKED', 422, details);
  }
}

export class ConnectorRateLimitError extends MetaOSError {
  public readonly retryAfterSeconds: number;

  constructor(provider: string, retryAfterSeconds: number = 60, details?: Record<string, unknown>) {
    super(`Rate limit exceeded for provider API: ${provider}`, 'CONNECTOR_RATE_LIMIT_EXCEEDED', 429, details);
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export class CircuitBreakerOpenError extends MetaOSError {
  constructor(serviceName: string, details?: Record<string, unknown>) {
    super(`Circuit breaker is OPEN for service: ${serviceName}`, 'CIRCUIT_BREAKER_OPEN', 503, details);
  }
}
