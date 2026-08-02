import { RedisCacheClient } from '@metaos/database';

/**
 * Webhook Deduplication Store using Redis keys with TTL
 */
export class WebhookDeduplicationStore {
  private static readonly TTL_SECONDS = 86400 * 7; // 7 days retention

  public static async isDuplicate(provider: string, eventId: string): Promise<boolean> {
    const redis = RedisCacheClient.getInstance();
    const key = `wh_dedup:${provider}:${eventId}`;
    const existing = await redis.get<boolean>(key);
    return existing === true;
  }

  public static async markProcessed(provider: string, eventId: string): Promise<void> {
    const redis = RedisCacheClient.getInstance();
    const key = `wh_dedup:${provider}:${eventId}`;
    await redis.set(key, true, this.TTL_SECONDS);
  }
}
