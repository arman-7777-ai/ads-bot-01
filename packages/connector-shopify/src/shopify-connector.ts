import { IBaseConnector } from '@metaos/connector-registry';
import { MetaOSError, AuthenticationError, ConnectorRateLimitError } from '@metaos/core';
import crypto from 'node:crypto';

export interface IShopifyAuthConfig {
  accessToken?: string;
  code?: string;
  shopDomain: string;
  clientId?: string;
  clientSecret?: string;
}

export interface IShopifyTelemetryData {
  totalRevenue: number;
  totalOrders: number;
  aov: number;
  currency: string;
  topProducts: { title: string; quantity: number }[];
}

export interface IShopifyOrder {
  id: number;
  name: string;
  total_price: string;
  currency: string;
  created_at: string;
  updated_at: string;
  financial_status: string;
  fulfillment_status: string | null;
  line_items: { id: number; title: string; quantity: number; price: string }[];
  customer?: { id: number; email: string; first_name: string; last_name: string };
}

export interface IShopifyProduct {
  id: number;
  title: string;
  body_html: string;
  vendor: string;
  product_type: string;
  created_at: string;
  handle: string;
  variants: { id: number; title: string; price: string; sku: string; inventory_quantity: number }[];
}

export interface IShopifyCustomer {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  orders_count: number;
  total_spent: string;
  created_at: string;
}

export interface IShopifyInventoryLevel {
  inventory_item_id: number;
  location_id: number;
  available: number;
  updated_at: string;
}

export interface IShopifyCollection {
  id: number;
  title: string;
  handle: string;
  updated_at: string;
  products_count?: number;
}

export class ShopifyConnector implements IBaseConnector<{ shopDomain: string }, IShopifyAuthConfig> {
  public readonly connectorId = 'shopify';
  public readonly connectorVersion = '2024-04';
  public readonly providerName = 'Shopify';

  private isInitialized = false;
  private shopDomain?: string;
  private accessToken?: string;

  public async initialize(tenantId: string, config: { shopDomain: string; accessToken?: string }): Promise<void> {
    if (!config.shopDomain) {
      throw new MetaOSError('Shopify Initialization Error: Missing shopDomain in config', 'INVALID_CONFIG', 400);
    }
    this.shopDomain = config.shopDomain.replace(/^https?:\/\//, '').replace(/\/$/, '');
    this.accessToken = config.accessToken;
    this.isInitialized = true;
  }

  public async authenticate(authPayload: IShopifyAuthConfig): Promise<{ accessToken: string; expiresAt?: Date }> {
    if (!authPayload.accessToken || !authPayload.shopDomain) {
      throw new MetaOSError('Shopify Auth Error: Missing accessToken or shopDomain', 'OAUTH_FAILED', 400);
    }

    this.shopDomain = authPayload.shopDomain.replace(/^https?:\/\//, '').replace(/\/$/, '');
    this.accessToken = authPayload.accessToken;
    this.isInitialized = true;

    return {
      accessToken: authPayload.accessToken
    };
  }

  private cleanDomain(domain: string): string {
    return domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
  }

  private async requestShopifyApi<T>(
    shopDomain: string,
    accessToken: string,
    path: string,
    options?: { maxRetries?: number }
  ): Promise<T> {
    const domain = this.cleanDomain(shopDomain);
    const url = `https://${domain}/admin/api/${this.connectorVersion}/${path}`;
    const maxRetries = options?.maxRetries ?? 3;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const res = await fetch(url, {
          headers: {
            'X-Shopify-Access-Token': accessToken,
            'Content-Type': 'application/json'
          }
        });

        if (!res.ok) {
          if (res.status === 401 || res.status === 403) {
            throw new AuthenticationError(`Shopify API Auth Error: Access token invalid or expired (HTTP ${res.status})`, { shopDomain: domain });
          }
          if (res.status === 429) {
            if (attempt < maxRetries) {
              const delayMs = Math.pow(2, attempt) * 200 + Math.random() * 100;
              await new Promise((resolve) => setTimeout(resolve, delayMs));
              continue;
            }
            throw new ConnectorRateLimitError('Shopify', 60, { shopDomain: domain });
          }
          if (res.status >= 500 && attempt < maxRetries) {
            const delayMs = Math.pow(2, attempt) * 200 + Math.random() * 100;
            await new Promise((resolve) => setTimeout(resolve, delayMs));
            continue;
          }
          throw new MetaOSError(`Shopify API Error: Server responded with HTTP ${res.status}`, 'SHOPIFY_API_ERROR', res.status);
        }

        return (await res.json()) as T;
      } catch (err: any) {
        if (err instanceof MetaOSError) throw err;
        if (attempt < maxRetries) {
          const delayMs = Math.pow(2, attempt) * 200 + Math.random() * 100;
          await new Promise((resolve) => setTimeout(resolve, delayMs));
          continue;
        }
        throw new MetaOSError(`Shopify Request Failure: ${err.message}`, 'SHOPIFY_REQUEST_FAILED', 500);
      }
    }

    throw new MetaOSError('Shopify API Max Retries Exhausted', 'SHOPIFY_RETRIES_EXHAUSTED', 500);
  }

  // 1. Live Telemetry
  public async fetchLiveTelemetry(shopDomain: string, accessToken: string): Promise<IShopifyTelemetryData> {
    const data = await this.requestShopifyApi<{ orders: IShopifyOrder[] }>(shopDomain, accessToken, 'orders.json?status=any&limit=50');
    const orders = data.orders || [];

    let totalRevenue = 0;
    const productCounts: Record<string, number> = {};

    for (const order of orders) {
      totalRevenue += parseFloat(order.total_price || '0');
      for (const item of order.line_items || []) {
        productCounts[item.title] = (productCounts[item.title] || 0) + item.quantity;
      }
    }

    const topProducts = Object.entries(productCounts)
      .map(([title, quantity]) => ({ title, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    const totalOrders = orders.length;
    const aov = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const currency = orders[0]?.currency || 'USD';

    return {
      totalRevenue,
      totalOrders,
      aov,
      currency,
      topProducts
    };
  }

  // 2. Orders API Feed with Cursor/Since_ID Incremental Sync
  public async fetchOrders(
    shopDomain: string,
    accessToken: string,
    options?: { limit?: number; sinceId?: string; status?: string }
  ): Promise<{ orders: IShopifyOrder[]; nextCursor?: string }> {
    const limit = options?.limit ?? 50;
    const status = options?.status ?? 'any';
    const sinceParam = options?.sinceId ? `&since_id=${options.sinceId}` : '';
    const path = `orders.json?status=${status}&limit=${limit}${sinceParam}`;

    const data = await this.requestShopifyApi<{ orders: IShopifyOrder[] }>(shopDomain, accessToken, path);
    const orders = data.orders || [];
    const nextCursor = orders.length > 0 ? String(orders[orders.length - 1].id) : undefined;

    return { orders, nextCursor };
  }

  // 3. Products API Feed
  public async fetchProducts(
    shopDomain: string,
    accessToken: string,
    options?: { limit?: number; sinceId?: string }
  ): Promise<{ products: IShopifyProduct[]; nextCursor?: string }> {
    const limit = options?.limit ?? 50;
    const sinceParam = options?.sinceId ? `&since_id=${options.sinceId}` : '';
    const path = `products.json?limit=${limit}${sinceParam}`;

    const data = await this.requestShopifyApi<{ products: IShopifyProduct[] }>(shopDomain, accessToken, path);
    const products = data.products || [];
    const nextCursor = products.length > 0 ? String(products[products.length - 1].id) : undefined;

    return { products, nextCursor };
  }

  // 4. Customers API Feed
  public async fetchCustomers(
    shopDomain: string,
    accessToken: string,
    options?: { limit?: number; sinceId?: string }
  ): Promise<{ customers: IShopifyCustomer[]; nextCursor?: string }> {
    const limit = options?.limit ?? 50;
    const sinceParam = options?.sinceId ? `&since_id=${options.sinceId}` : '';
    const path = `customers.json?limit=${limit}${sinceParam}`;

    const data = await this.requestShopifyApi<{ customers: IShopifyCustomer[] }>(shopDomain, accessToken, path);
    const customers = data.customers || [];
    const nextCursor = customers.length > 0 ? String(customers[customers.length - 1].id) : undefined;

    return { customers, nextCursor };
  }

  // 5. Inventory API Feed
  public async fetchInventoryLevels(
    shopDomain: string,
    accessToken: string,
    options?: { locationIds?: string[] }
  ): Promise<{ inventory_levels: IShopifyInventoryLevel[] }> {
    const locParam = options?.locationIds ? `?location_ids=${options.locationIds.join(',')}` : '';
    const path = `inventory_levels.json${locParam}`;

    const data = await this.requestShopifyApi<{ inventory_levels: IShopifyInventoryLevel[] }>(shopDomain, accessToken, path);
    return { inventory_levels: data.inventory_levels || [] };
  }

  // 6. Collections API Feed
  public async fetchCollections(
    shopDomain: string,
    accessToken: string,
    options?: { limit?: number }
  ): Promise<{ collections: IShopifyCollection[] }> {
    const limit = options?.limit ?? 50;
    const path = `custom_collections.json?limit=${limit}`;

    const data = await this.requestShopifyApi<{ custom_collections: IShopifyCollection[] }>(shopDomain, accessToken, path);
    return { collections: data.custom_collections || [] };
  }

  // 7. HMAC Webhook Signature Verification
  public verifyWebhookHmac(rawBody: string, hmacHeader: string, secret: string): boolean {
    if (!rawBody || !hmacHeader || !secret) return false;
    const calculatedHmac = crypto.createHmac('sha256', secret).update(rawBody, 'utf8').digest('base64');
    const bufA = Buffer.from(calculatedHmac);
    const bufB = Buffer.from(hmacHeader);
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(new Uint8Array(bufA), new Uint8Array(bufB));
  }

  // 8. Health Check
  public async healthCheck(tenantId: string): Promise<{ isHealthy: boolean; statusMessage: string }> {
    return {
      isHealthy: this.isInitialized,
      statusMessage: this.isInitialized
        ? `Shopify Connector active for ${this.shopDomain}`
        : 'Shopify Connector uninitialized'
    };
  }
}
