import { MetaOSError } from '@metaos/core';
/**
 * Universal HTTP Client with OpenTelemetry correlation header propagation
 */
export class HttpClient {
    static async request(url, context, options = {}) {
        const headers = {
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
                throw new MetaOSError(`HTTP Request Failed: ${response.status} ${response.statusText} on ${url}`, 'HTTP_REQUEST_ERROR', response.status);
            }
            return (await response.json());
        }
        catch (error) {
            if (error instanceof MetaOSError)
                throw error;
            throw new MetaOSError(`HTTP Execution Error: ${error.message}`, 'HTTP_CLIENT_FAILURE', 500);
        }
    }
}
//# sourceMappingURL=http-client.js.map