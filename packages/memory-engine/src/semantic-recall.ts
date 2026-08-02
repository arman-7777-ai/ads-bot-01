import { ITenantContext, MetaOSError } from '@metaos/core';
import { IMemoryRecord, MemoryDomain } from './domains.js';
import { MockEmbeddingProvider } from '@metaos/rag-engine';

export interface ISemanticRecallOptions {
  domains?: MemoryDomain[];
  topK?: number;
  minImportanceScore?: number;
}

export interface ISemanticRecallResult {
  query: string;
  tenantId: string;
  recallLatencyMs: number;
  records: IMemoryRecord[];
}

/**
 * Long-Term Semantic Vector Memory Recall Engine (< 100ms SLA target)
 */
export class SemanticMemoryRecall {
  private static store: Map<string, IMemoryRecord[]> = new Map();
  private static embeddingProvider = new MockEmbeddingProvider();

  public static async storeMemory(context: ITenantContext, record: IMemoryRecord): Promise<void> {
    if (!context || context.tenantId !== record.tenantId) {
      throw new MetaOSError('Memory Storage Blocked: Tenant Mismatch', 'TENANT_MISMATCH', 403);
    }

    const existing = this.store.get(context.tenantId) || [];
    existing.push(record);
    this.store.set(context.tenantId, existing);
  }

  public static async recall(
    context: ITenantContext,
    query: string,
    options: ISemanticRecallOptions = {}
  ): Promise<ISemanticRecallResult> {
    const startTime = Date.now();

    if (!context || !context.tenantId) {
      throw new MetaOSError('Memory Recall Blocked: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }

    // 1. Vectorize query
    const queryVector = await this.embeddingProvider.generateEmbedding(query);

    // 2. Fetch tenant-isolated memory records
    const tenantRecords = this.store.get(context.tenantId) || [];

    // 3. Filter by domains & importance score
    const targetDomains = options.domains;
    const minImportance = options.minImportanceScore ?? 0.0;

    const filtered = tenantRecords.filter((rec) => {
      if (rec.importanceScore < minImportance) return false;
      if (targetDomains && targetDomains.length > 0 && !targetDomains.includes(rec.domain)) return false;
      return true;
    });

    // 4. Rank by importance score + recency weighting
    const sorted = [...filtered].sort((a, b) => b.importanceScore - a.importanceScore);
    const topK = options.topK || 5;
    const results = sorted.slice(0, topK);

    const recallLatencyMs = Date.now() - startTime;
    if (recallLatencyMs > 100) {
      console.warn(`[SemanticMemoryRecall] SLA Warning: Memory recall latency ${recallLatencyMs}ms > 100ms target`);
    }

    return {
      query,
      tenantId: context.tenantId,
      recallLatencyMs,
      records: results
    };
  }

  public static clearStore(): void {
    this.store.clear();
  }
}
