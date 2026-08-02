import { ITenantContext, MetaOSError } from '@metaos/core';

export interface IHttpRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
}

/**
 * Universal HTTP Client with OpenTelemetry correlation header propagation
 */
export class HttpClient {
  public static async request<T>(
    url: string,
    context: ITenantContext,
    options: IHttpRequestOptions = {}
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Tenant-ID': context.tenantId,
      'X-Correlation-ID': context.correlationId,
      ...(options.headers || {})
    };

    const method = options.method || 'GET';
    const body = options.body ? JSON.stringify(options.body) : undefined;

    try {
      const response = await fetch(url, {
        method,
        headers,
        body
      });

      if (!response.ok) {
        throw new MetaOSError(
          `HTTP Request Failed: ${response.status} ${response.statusText} on ${url}`,
          'HTTP_REQUEST_ERROR',
          response.status
        );
      }

      return (await response.json()) as T;
    } catch (error) {
      if (error instanceof MetaOSError) throw error;
      throw new MetaOSError(`HTTP Execution Error: ${(error as Error).message}`, 'HTTP_CLIENT_FAILURE', 500);
    }
  }
}
