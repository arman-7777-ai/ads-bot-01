import { ITenantContext } from '@metaos/core';
export interface IHttpRequestOptions {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    headers?: Record<string, string>;
    body?: unknown;
    timeoutMs?: number;
}
/**
 * Universal HTTP Client with OpenTelemetry correlation header propagation
 */
export declare class HttpClient {
    static request<T>(url: string, context: ITenantContext, options?: IHttpRequestOptions): Promise<T>;
}
//# sourceMappingURL=http-client.d.ts.map