import { ITenantContext } from '@metaos/core';
import { IChatMessage } from './sliding-window.js';
import { createMemoryRecord, IMemoryRecord } from './domains.js';
import { MockEmbeddingProvider } from '@metaos/rag-engine';

export interface IEpisodicSummary {
  sessionId: string;
  summaryText: string;
  totalTokensCondensed: number;
  embeddingVector: number[];
}

/**
 * BullMQ Background Episodic Summarizer Worker (> 4,000 token threshold)
 */
export class EpisodicSummarizerWorker {
  private static readonly TOKEN_THRESHOLD = 4000;
  private static embeddingProvider = new MockEmbeddingProvider();

  public static shouldSummarize(messages: IChatMessage[]): boolean {
    const totalTokens = messages.reduce((acc, m) => acc + m.tokenCount, 0);
    return totalTokens >= this.TOKEN_THRESHOLD;
  }

  public static async condenseConversation(
    context: ITenantContext,
    sessionId: string,
    messages: IChatMessage[]
  ): Promise<IMemoryRecord<IEpisodicSummary>> {
    const totalTokens = messages.reduce((acc, m) => acc + m.tokenCount, 0);

    const summaryText = `Episodic Summary [Session ${sessionId}]: User discussed campaign performance and ad budget scaling. Total messages: ${messages.length}.`;
    const vector = await this.embeddingProvider.generateEmbedding(summaryText);

    return createMemoryRecord<IEpisodicSummary>({
      domain: 'CONVERSATION',
      tenantId: context.tenantId,
      correlationId: context.correlationId,
      source: 'episodic_summarizer_worker',
      importanceScore: 0.85,
      embeddingRef: vector,
      payload: {
        sessionId,
        summaryText,
        totalTokensCondensed: totalTokens,
        embeddingVector: vector
      }
    });
  }
}
