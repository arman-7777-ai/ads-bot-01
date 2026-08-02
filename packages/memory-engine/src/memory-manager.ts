import { ITenantContext } from '@metaos/core';
import { SlidingWindowChatBuffer, IChatMessage } from './sliding-window.js';
import { SemanticMemoryRecall, ISemanticRecallOptions, ISemanticRecallResult } from './semantic-recall.js';
import { createMemoryRecord, IMemoryRecord, MemoryDomain } from './domains.js';

/**
 * Unified Memory Platform Manager Facade
 */
export class MemoryManager {
  public static async recordChatMessage(
    context: ITenantContext,
    sessionId: string,
    message: Omit<IChatMessage, 'timestamp' | 'tokenCount'>
  ): Promise<IChatMessage[]> {
    return SlidingWindowChatBuffer.pushMessage(context, sessionId, message);
  }

  public static async getRecentChatBuffer(context: ITenantContext, sessionId: string): Promise<IChatMessage[]> {
    return SlidingWindowChatBuffer.getRecentMessages(context, sessionId);
  }

  public static async saveMemory<T>(
    context: ITenantContext,
    domain: MemoryDomain,
    source: string,
    payload: T,
    importanceScore: number = 0.5
  ): Promise<IMemoryRecord<T>> {
    const record = createMemoryRecord<T>({
      domain,
      tenantId: context.tenantId,
      correlationId: context.correlationId,
      source,
      payload,
      importanceScore
    });

    await SemanticMemoryRecall.storeMemory(context, record as unknown as IMemoryRecord);
    return record;
  }

  public static async recallLongTermMemory(
    context: ITenantContext,
    query: string,
    options?: ISemanticRecallOptions
  ): Promise<ISemanticRecallResult> {
    return SemanticMemoryRecall.recall(context, query, options);
  }
}
