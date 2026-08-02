import { ITenantContext, MetaOSError } from '@metaos/core';
import { HttpClient, TokenBucketRateLimiter } from '@metaos/connector-registry';

export interface IMetaGraphOptions {
  accessToken: string;
  apiVersion?: string;
}

/**
 * Meta Graph API Client Adapter (`v20.0`)
 */
export class MetaGraphApiClient {
  private accessToken: string;
  private apiVersion: string;
  private rateLimiter: TokenBucketRateLimiter;

  constructor(options: IMetaGraphOptions) {
    this.accessToken = options.accessToken;
    this.apiVersion = options.apiVersion || 'v20.0';
    this.rateLimiter = new TokenBucketRateLimiter({ capacity: 200, refillRatePerSecond: 10 });
  }

  public async getAdAccountInsights<T>(
    context: ITenantContext,
    adAccountId: string,
    fields: string[] = ['campaign_name', 'impressions', 'clicks', 'spend', 'actions']
  ): Promise<T> {
    this.rateLimiter.consume('MetaGraphAPI');

    const fieldsParam = fields.join(',');
    const url = `https://graph.facebook.com/${this.apiVersion}/${adAccountId}/insights?fields=${fieldsParam}&access_token=${this.accessToken}`;

    try {
      const response = await HttpClient.request<{ data: T; error?: unknown }>(url, context, {
        method: 'GET'
      });

      if (response.error) {
        throw new MetaOSError(`Meta Graph API Insight Query Error: ${JSON.stringify(response.error)}`, 'META_GRAPH_ERROR', 400);
      }

      return response.data;
    } catch (error) {
      if (error instanceof MetaOSError) throw error;
      throw new MetaOSError(`Meta Client Failure: ${(error as Error).message}`, 'META_CLIENT_FAILURE', 500);
    }
  }
}
