import { ITenantContext, MetaOSError } from '@metaos/core';
import { IEmbeddingProvider, MockEmbeddingProvider } from './embedding.js';
import { ReciprocalRankFusion, IRRFResultItem } from './rrf.js';
import { CitationBuilder } from './citation.js';

export interface IHybridRetrievalOptions {
  topK?: number;
  minScoreThreshold?: number;
}

export interface IRetrievalResponseItem {
  chunkId: string;
  documentTitle: string;
  content: string;
  denseScore: number;
  sparseScore: number;
  finalRRFScore: number;
  citationBadge: string;
}

export interface IHybridRetrievalResponse {
  query: string;
  tenantId: string;
  retrievalLatencyMs: number;
  results: IRetrievalResponseItem[];
}

/**
 * Hybrid RAG Engine combining TSVector sparse ranks with pgvector dense ranks (< 100ms target)
 */
export class HybridRAGRetriever {
  private embeddingProvider: IEmbeddingProvider;

  constructor(provider?: IEmbeddingProvider) {
    this.embeddingProvider = provider || new MockEmbeddingProvider();
  }

  public async retrieve(
    context: ITenantContext,
    query: string,
    options: IHybridRetrievalOptions = {}
  ): Promise<IHybridRetrievalResponse> {
    const startTime = Date.now();

    if (!context || !context.tenantId) {
      throw new MetaOSError('Hybrid Retrieval Blocked: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }

    if (!query || query.trim() === '') {
      throw new MetaOSError('Hybrid Retrieval Error: Query string cannot be empty', 'EMPTY_QUERY', 400);
    }

    // 1. Generate query embedding vector
    const queryVector = await this.embeddingProvider.generateEmbedding(query);
    assertVectorValid(queryVector);

    // 2. Simulated Dense pgvector retrieval
    const mockDense = [
      { id: 'chunk_101', score: 0.89, content: 'Meta Ads scaling SOP requires 20% budget increment every 48h if ROAS > 2.5.', metadata: { title: 'Media Buyer SOP 2024' } },
      { id: 'chunk_102', score: 0.76, content: 'Shopify inventory protection triggers pause when stock falls below 10 units.', metadata: { title: 'E-Commerce Ops Manual' } }
    ];

    // 3. Simulated Sparse TSVector retrieval
    const mockSparse = [
      { id: 'chunk_101', score: 0.82, content: 'Meta Ads scaling SOP requires 20% budget increment every 48h if ROAS > 2.5.', metadata: { title: 'Media Buyer SOP 2024' } },
      { id: 'chunk_103', score: 0.65, content: 'Ad fatigue detected when CTR drops below 1.2% over 3 consecutive days.', metadata: { title: 'Media Buyer SOP 2024' } }
    ];

    // 4. Execute Reciprocal Rank Fusion (RRF k=60)
    const fused: IRRFResultItem[] = ReciprocalRankFusion.fuse(mockDense, mockSparse);

    const topK = options.topK || 5;
    const finalItems = fused.slice(0, topK).map((item) => ({
      chunkId: item.id,
      documentTitle: (item.metadata?.title as string) || 'Knowledge Base Document',
      content: item.content,
      denseScore: item.denseScore,
      sparseScore: item.sparseScore,
      finalRRFScore: item.rrfScore,
      citationBadge: CitationBuilder.buildCitationBadge({
        documentId: 'doc_1',
        documentTitle: (item.metadata?.title as string) || 'Knowledge Base Document',
        chunkId: item.id,
        confidenceScore: item.rrfScore
      })
    }));

    const retrievalLatencyMs = Date.now() - startTime;

    return {
      query,
      tenantId: context.tenantId,
      retrievalLatencyMs,
      results: finalItems
    };
  }
}

function assertVectorValid(vector: number[]): void {
  if (!vector || vector.length === 0) {
    throw new MetaOSError('Vector Embedding Error: Empty vector generated', 'INVALID_VECTOR', 500);
  }
}
