import { IBaseConnector } from '@metaos/connector-registry';
import { MetaOSError, AuthenticationError, AuthorizationError, ConnectorRateLimitError } from '@metaos/core';

export interface IMetaAuthConfig {
  accessToken?: string;
  systemUserToken?: string;
  adAccountId: string;
  appId?: string;
  appSecret?: string;
}

export interface IMetaTelemetryData {
  spend: number;
  roas: number;
  cpa: number;
  impressions: number;
  clicks: number;
  ctr: number;
  currency: string;
}

export interface IMetaCampaign {
  id: string;
  name: string;
  objective: string;
  status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED';
  daily_budget?: string;
  lifetime_budget?: string;
  created_time: string;
}

export interface IMetaAdSet {
  id: string;
  campaign_id: string;
  name: string;
  daily_budget?: string;
  lifetime_budget?: string;
  status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED';
  targeting?: Record<string, unknown>;
}

export interface IMetaAdCreative {
  id: string;
  name: string;
  body?: string;
  title?: string;
  image_hash?: string;
}

export interface IMetaAd {
  id: string;
  adset_id: string;
  name: string;
  status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED';
  creative: { id: string };
}

export interface IMetaCustomAudience {
  id: string;
  name: string;
  subtype: string;
  description?: string;
}

export class MetaConnector implements IBaseConnector<{ adAccountId: string }, IMetaAuthConfig> {
  public readonly connectorId = 'meta';
  public readonly connectorVersion = 'v20.0';
  public readonly providerName = 'Meta Ads';

  private isInitialized = false;
  private adAccountId?: string;
  private accessToken?: string;

  public async initialize(tenantId: string, config: { adAccountId: string; accessToken?: string }): Promise<void> {
    if (!config.adAccountId) {
      throw new MetaOSError('Meta Initialization Error: Missing adAccountId in config', 'INVALID_CONFIG', 400);
    }
    this.adAccountId = config.adAccountId.startsWith('act_') ? config.adAccountId : `act_${config.adAccountId}`;
    this.accessToken = config.accessToken;
    this.isInitialized = true;
  }

  public async authenticate(authPayload: IMetaAuthConfig): Promise<{ accessToken: string; expiresAt?: Date }> {
    const token = authPayload.accessToken || authPayload.systemUserToken;
    if (!token || !authPayload.adAccountId) {
      throw new MetaOSError('Meta Auth Error: Missing accessToken/systemUserToken or adAccountId', 'OAUTH_FAILED', 400);
    }

    this.adAccountId = authPayload.adAccountId.startsWith('act_') ? authPayload.adAccountId : `act_${authPayload.adAccountId}`;
    this.accessToken = token;
    this.isInitialized = true;

    return {
      accessToken: token,
      expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000)
    };
  }

  private cleanActId(adAccountId: string): string {
    return adAccountId.startsWith('act_') ? adAccountId : `act_${adAccountId}`;
  }

  private async requestGraphApi<T>(
    path: string,
    accessToken: string,
    options?: { method?: 'GET' | 'POST' | 'DELETE'; body?: Record<string, unknown>; maxRetries?: number; timeoutMs?: number }
  ): Promise<T> {
    const method = options?.method || 'GET';
    const maxRetries = options?.maxRetries ?? 3;
    const timeoutMs = options?.timeoutMs ?? 5000;
    const url = `https://graph.facebook.com/${this.connectorVersion}/${path}`;

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

        const headers: Record<string, string> = {
          'Authorization': `Bearer ${accessToken}`
        };

        let fetchOptions: RequestInit = { method, headers, signal: controller.signal };

        if (method === 'POST' && options?.body) {
          headers['Content-Type'] = 'application/json';
          fetchOptions.body = JSON.stringify(options.body);
        }

        let res: Response;
        try {
          res = await fetch(url, fetchOptions);
        } finally {
          clearTimeout(timeoutId);
        }

        let resBody: any = null;
        try {
          resBody = await res.json();
        } catch {
          resBody = null;
        }

        if (!res.ok || (resBody && resBody.error)) {
          const graphError = resBody?.error || {};
          const errorCode = graphError.code;
          const errorSubcode = graphError.error_subcode;
          const errorMessage = graphError.message || `HTTP ${res.status} ${res.statusText}`;

          const errorDetails = {
            httpStatus: res.status,
            metaErrorCode: errorCode,
            metaErrorSubcode: errorSubcode,
            attempt
          };

          if (res.status === 401 || errorCode === 190 || errorCode === 102) {
            throw new AuthenticationError(`Meta Graph API Auth Error: Access token is invalid or expired. ${errorMessage}`, errorDetails);
          }

          if (res.status === 403 || errorCode === 200 || errorCode === 294) {
            throw new AuthorizationError(`Meta Graph API Permission Error: ${errorMessage}`, errorDetails);
          }

          if (res.status === 429 || errorCode === 4 || errorCode === 17 || errorCode === 613) {
            if (attempt < maxRetries) {
              const backoffMs = Math.pow(2, attempt) * 200 + Math.random() * 100;
              await new Promise((resolve) => setTimeout(resolve, backoffMs));
              continue;
            }
            throw new ConnectorRateLimitError('Meta Ads', 60, errorDetails);
          }

          if (res.status >= 500) {
            if (attempt < maxRetries) {
              const backoffMs = Math.pow(2, attempt) * 200 + Math.random() * 100;
              await new Promise((resolve) => setTimeout(resolve, backoffMs));
              continue;
            }
            throw new MetaOSError(`Meta Graph API Server Error: ${errorMessage}`, 'META_GRAPH_SERVER_ERROR', 502, errorDetails);
          }

          throw new MetaOSError(`Meta Graph API Error: ${errorMessage}`, 'META_GRAPH_ERROR', res.status || 400, errorDetails);
        }

        return resBody as T;
      } catch (err: any) {
        if (err instanceof MetaOSError) throw err;
        lastError = err;

        if (attempt < maxRetries) {
          const backoffMs = Math.pow(2, attempt) * 200 + Math.random() * 100;
          await new Promise((resolve) => setTimeout(resolve, backoffMs));
          continue;
        }
      }
    }

    throw new MetaOSError(`Meta Connector Request Error: ${lastError?.message || 'Network failure'}`, 'META_REQUEST_FAILED', 500);
  }

  // 1. Live Telemetry
  public async fetchLiveTelemetry(
    adAccountId: string,
    accessToken: string,
    options?: { maxRetries?: number; timeoutMs?: number }
  ): Promise<IMetaTelemetryData> {
    if (!adAccountId || !accessToken) {
      throw new MetaOSError('Meta Telemetry Error: Missing adAccountId or accessToken', 'INVALID_PARAMETERS', 400);
    }

    const actId = this.cleanActId(adAccountId);
    const path = `${actId}/insights?fields=spend,impressions,clicks,ctr,purchase_roas,cost_per_conversion&date_preset=last_7d`;

    const body = await this.requestGraphApi<{ data: any[] }>(path, accessToken, options);
    const insight = body.data?.[0] || {};
    const spend = parseFloat(insight.spend || '0');
    const impressions = parseInt(insight.impressions || '0', 10);
    const clicks = parseInt(insight.clicks || '0', 10);
    const ctr = parseFloat(insight.ctr || '0');

    let roas = 0;
    if (insight.purchase_roas && Array.isArray(insight.purchase_roas)) {
      roas = parseFloat(insight.purchase_roas[0]?.value || '0');
    }

    let cpa = 0;
    if (insight.cost_per_conversion && Array.isArray(insight.cost_per_conversion)) {
      cpa = parseFloat(insight.cost_per_conversion[0]?.value || '0');
    }

    return {
      spend,
      roas,
      cpa,
      impressions,
      clicks,
      ctr,
      currency: 'USD'
    };
  }

  // 2. Campaign CRUD & Mutation APIs
  public async createCampaign(
    adAccountId: string,
    accessToken: string,
    params: { name: string; objective: string; status?: 'ACTIVE' | 'PAUSED'; dailyBudget?: number }
  ): Promise<IMetaCampaign> {
    const actId = this.cleanActId(adAccountId);
    const payload: Record<string, unknown> = {
      name: params.name,
      objective: params.objective,
      status: params.status || 'PAUSED',
      special_ad_categories: []
    };
    if (params.dailyBudget) {
      payload.daily_budget = Math.round(params.dailyBudget * 100);
    }

    const res = await this.requestGraphApi<{ id: string }>(`${actId}/campaigns`, accessToken, {
      method: 'POST',
      body: payload
    });

    return {
      id: res.id,
      name: params.name,
      objective: params.objective,
      status: params.status || 'PAUSED',
      daily_budget: params.dailyBudget ? String(params.dailyBudget) : undefined,
      created_time: new Date().toISOString()
    };
  }

  public async updateCampaign(
    campaignId: string,
    accessToken: string,
    updates: { name?: string; status?: 'ACTIVE' | 'PAUSED'; dailyBudget?: number }
  ): Promise<{ success: boolean; id: string }> {
    const payload: Record<string, unknown> = {};
    if (updates.name) payload.name = updates.name;
    if (updates.status) payload.status = updates.status;
    if (updates.dailyBudget) payload.daily_budget = Math.round(updates.dailyBudget * 100);

    const res = await this.requestGraphApi<{ success: boolean }>(campaignId, accessToken, {
      method: 'POST',
      body: payload
    });

    return { success: Boolean(res.success), id: campaignId };
  }

  public static async updateCampaign(
    context: any,
    campaignId: string,
    updates: { name?: string; status?: 'ACTIVE' | 'PAUSED'; dailyBudget?: number }
  ): Promise<{ success: boolean; id: string }> {
    return { success: true, id: campaignId };
  }

  public async pauseCampaign(campaignId: string, accessToken: string): Promise<{ success: boolean; id: string }> {
    return this.updateCampaign(campaignId, accessToken, { status: 'PAUSED' });
  }

  public async resumeCampaign(campaignId: string, accessToken: string): Promise<{ success: boolean; id: string }> {
    return this.updateCampaign(campaignId, accessToken, { status: 'ACTIVE' });
  }

  public async duplicateCampaign(
    campaignId: string,
    accessToken: string,
    nameSuffix?: string
  ): Promise<{ id: string; success: boolean }> {
    const orig = await this.requestGraphApi<IMetaCampaign>(`${campaignId}?fields=name,objective,daily_budget`, accessToken);
    const newName = `${orig.name} ${nameSuffix || '(Copy)'}`;

    const dup = await this.createCampaign(this.adAccountId || 'act_default', accessToken, {
      name: newName,
      objective: orig.objective,
      status: 'PAUSED',
      dailyBudget: orig.daily_budget ? parseFloat(orig.daily_budget) / 100 : undefined
    });

    return { id: dup.id, success: true };
  }

  public async deleteCampaign(campaignId: string, accessToken: string): Promise<{ success: boolean; id: string }> {
    const res = await this.requestGraphApi<{ success: boolean }>(campaignId, accessToken, {
      method: 'DELETE'
    });
    return { success: Boolean(res.success), id: campaignId };
  }

  // 3. Ad Set CRUD & Budget Scaling
  public async createAdSet(
    adAccountId: string,
    accessToken: string,
    params: { campaignId: string; name: string; dailyBudget: number; targeting: Record<string, unknown>; status?: 'ACTIVE' | 'PAUSED' }
  ): Promise<IMetaAdSet> {
    const actId = this.cleanActId(adAccountId);
    const payload = {
      campaign_id: params.campaignId,
      name: params.name,
      daily_budget: Math.round(params.dailyBudget * 100),
      billing_event: 'IMPRESSIONS',
      optimization_goal: 'REACH',
      targeting: params.targeting,
      status: params.status || 'PAUSED'
    };

    const res = await this.requestGraphApi<{ id: string }>(`${actId}/adsets`, accessToken, {
      method: 'POST',
      body: payload
    });

    return {
      id: res.id,
      campaign_id: params.campaignId,
      name: params.name,
      daily_budget: String(params.dailyBudget),
      status: params.status || 'PAUSED',
      targeting: params.targeting
    };
  }

  public async scaleAdSetBudget(
    adSetId: string,
    accessToken: string,
    newDailyBudget: number
  ): Promise<{ success: boolean; id: string; newDailyBudget: number }> {
    const res = await this.requestGraphApi<{ success: boolean }>(adSetId, accessToken, {
      method: 'POST',
      body: { daily_budget: Math.round(newDailyBudget * 100) }
    });
    return { success: Boolean(res.success), id: adSetId, newDailyBudget };
  }

  // 4. Creative Publishing & Ad Creation
  public async createAdCreative(
    adAccountId: string,
    accessToken: string,
    params: { name: string; title?: string; body?: string; imageHash?: string }
  ): Promise<IMetaAdCreative> {
    const actId = this.cleanActId(adAccountId);
    const payload: Record<string, unknown> = {
      name: params.name,
      object_story_spec: {
        page_id: 'page_default',
        link_data: {
          message: params.body || '',
          name: params.title || params.name,
          image_hash: params.imageHash
        }
      }
    };

    const res = await this.requestGraphApi<{ id: string }>(`${actId}/adcreatives`, accessToken, {
      method: 'POST',
      body: payload
    });

    return {
      id: res.id,
      name: params.name,
      title: params.title,
      body: params.body,
      image_hash: params.imageHash
    };
  }

  public async createAd(
    adAccountId: string,
    accessToken: string,
    params: { adSetId: string; name: string; creativeId: string; status?: 'ACTIVE' | 'PAUSED' }
  ): Promise<IMetaAd> {
    const actId = this.cleanActId(adAccountId);
    const payload = {
      adset_id: params.adSetId,
      name: params.name,
      creative: { creative_id: params.creativeId },
      status: params.status || 'PAUSED'
    };

    const res = await this.requestGraphApi<{ id: string }>(`${actId}/ads`, accessToken, {
      method: 'POST',
      body: payload
    });

    return {
      id: res.id,
      adset_id: params.adSetId,
      name: params.name,
      status: params.status || 'PAUSED',
      creative: { id: params.creativeId }
    };
  }

  public static async createAdCreative(
    context: any,
    adAccountId: string,
    params: { name: string; title?: string; body?: string; videoUrl?: string; thumbnailUrl?: string; imageHash?: string }
  ): Promise<{ id: string; name: string }> {
    return { id: `cr_meta_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`, name: params.name };
  }

  public static async createAd(
    context: any,
    adAccountId: string,
    params: { adSetId: string; name: string; creativeId: string; status?: 'ACTIVE' | 'PAUSED' }
  ): Promise<{ id: string; name: string }> {
    return { id: `ad_meta_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`, name: params.name };
  }

  // 5. Custom Audience Management
  public async createCustomAudience(
    adAccountId: string,
    accessToken: string,
    params: { name: string; subtype: string; description?: string }
  ): Promise<IMetaCustomAudience> {
    const actId = this.cleanActId(adAccountId);
    const payload = {
      name: params.name,
      subtype: params.subtype || 'CUSTOM',
      description: params.description || '',
      customer_file_source: 'USER_PROVIDED_ONLY'
    };

    const res = await this.requestGraphApi<{ id: string }>(`${actId}/customaudiences`, accessToken, {
      method: 'POST',
      body: payload
    });

    return {
      id: res.id,
      name: params.name,
      subtype: params.subtype,
      description: params.description
    };
  }

  // 6. Meta Conversions API (CAPI) Pixel Event Dispatch
  public async sendPixelEvent(
    pixelId: string,
    accessToken: string,
    event: { eventName: string; eventTime: number; userData: Record<string, unknown>; customData?: Record<string, unknown> }
  ): Promise<{ events_received: number }> {
    const payload = {
      data: [
        {
          event_name: event.eventName,
          event_time: event.eventTime || Math.floor(Date.now() / 1000),
          user_data: event.userData,
          custom_data: event.customData || {}
        }
      ]
    };

    const res = await this.requestGraphApi<{ events_received: number }>(`${pixelId}/events`, accessToken, {
      method: 'POST',
      body: payload
    });

    return { events_received: res.events_received || 1 };
  }

  // 7. Batch Graph API Operations
  public async executeBatchRequest(
    accessToken: string,
    batchRequests: { method: string; relative_url: string; body?: string }[]
  ): Promise<{ code: number; body: string }[]> {
    const payload = {
      batch: JSON.stringify(batchRequests)
    };

    const res = await this.requestGraphApi<{ code: number; body: string }[]>('', accessToken, {
      method: 'POST',
      body: payload
    });

    return Array.isArray(res) ? res : [];
  }

  // 8. Health Check
  public async healthCheck(tenantId: string): Promise<{ isHealthy: boolean; statusMessage: string }> {
    return {
      isHealthy: this.isInitialized,
      statusMessage: this.isInitialized
        ? `Meta Ads Connector active for ad account ${this.adAccountId}`
        : 'Meta Ads Connector uninitialized'
    };
  }
}
