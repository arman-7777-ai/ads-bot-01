import { ITenantContext, MetaOSError } from '@metaos/core';
import { HttpClient, TokenBucketRateLimiter } from '@metaos/connector-registry';

export interface IShopifyGraphQLOptions {
  shopDomain: string;
  accessToken: string;
  apiVersion?: string;
}

/**
 * Shopify Admin GraphQL API Client (`2024-07`) with rate limiting
 */
export class ShopifyGraphQLClient {
  private shopDomain: string;
  private accessToken: string;
  private apiVersion: string;
  private rateLimiter: TokenBucketRateLimiter;

  constructor(options: IShopifyGraphQLOptions) {
    this.shopDomain = options.shopDomain;
    this.accessToken = options.accessToken;
    this.apiVersion = options.apiVersion || '2024-07';
    this.rateLimiter = new TokenBucketRateLimiter({ capacity: 40, refillRatePerSecond: 2 });
  }

  public async query<T>(context: ITenantContext, query: string, variables?: Record<string, unknown>): Promise<T> {
    this.rateLimiter.consume('ShopifyGraphQL');

    const url = `https://${this.shopDomain}/admin/api/${this.apiVersion}/graphql.json`;
    const headers = {
      'X-Shopify-Access-Token': this.accessToken
    };

    try {
      const response = await HttpClient.request<{ data: T; errors?: unknown[] }>(url, context, {
        method: 'POST',
        headers,
        body: { query, variables }
      });

      if (response.errors && response.errors.length > 0) {
        throw new MetaOSError(`Shopify GraphQL Query Execution Failed: ${JSON.stringify(response.errors)}`, 'SHOPIFY_GRAPHQL_ERROR', 400);
      }

      return response.data;
    } catch (error) {
      if (error instanceof MetaOSError) throw error;
      throw new MetaOSError(`Shopify Client Error: ${(error as Error).message}`, 'SHOPIFY_CLIENT_FAILURE', 500);
    }
  }
}
