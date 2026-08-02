import { RedisCacheClient } from '@metaos/database';
import { ITenantContext, MetaOSError } from '@metaos/core';

export interface IChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  tokenCount: number;
}

/**
 * Redis Sliding Window Chat Memory Buffer (Last 20 messages, < 20ms target)
 */
export class SlidingWindowChatBuffer {
  private static readonly MAX_MESSAGES = 20;

  public static async pushMessage(
    context: ITenantContext,
    sessionId: string,
    message: Omit<IChatMessage, 'timestamp' | 'tokenCount'>
  ): Promise<IChatMessage[]> {
    const startTime = Date.now();
    this.validateTenant(context);

    const redis = RedisCacheClient.getInstance();
    const key = `mem_chat:${context.tenantId}:${sessionId}`;

    const existingMessages = (await redis.get<IChatMessage[]>(key)) || [];

    const fullMessage: IChatMessage = {
      ...message,
      timestamp: new Date().toISOString(),
      tokenCount: Math.ceil(message.content.length / 4)
    };

    const updated = [...existingMessages, fullMessage];
    // Keep only last 20 messages (sliding window)
    const trimmed = updated.slice(-this.MAX_MESSAGES);

    await redis.set(key, trimmed, 86400 * 30); // 30-day retention

    const latencyMs = Date.now() - startTime;
    if (latencyMs > 20) {
      console.warn(`[SlidingWindowChatBuffer] SLA Warning: Chat buffer update latency ${latencyMs}ms > 20ms target`);
    }

    return trimmed;
  }

  public static async getRecentMessages(context: ITenantContext, sessionId: string): Promise<IChatMessage[]> {
    const startTime = Date.now();
    this.validateTenant(context);

    const redis = RedisCacheClient.getInstance();
    const key = `mem_chat:${context.tenantId}:${sessionId}`;

    const messages = (await redis.get<IChatMessage[]>(key)) || [];

    const latencyMs = Date.now() - startTime;
    if (latencyMs > 20) {
      console.warn(`[SlidingWindowChatBuffer] SLA Warning: Chat buffer read latency ${latencyMs}ms > 20ms target`);
    }

    return messages;
  }

  private static validateTenant(context: ITenantContext): void {
    if (!context || !context.tenantId) {
      throw new MetaOSError('Sliding Window Buffer Blocked: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }
  }
}
