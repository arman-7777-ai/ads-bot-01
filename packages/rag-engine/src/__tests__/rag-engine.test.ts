import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DocumentParserRegistry } from '../parsers.js';
import { TextChunker } from '../chunker.js';
import { MockEmbeddingProvider } from '../embedding.js';
import { ReciprocalRankFusion } from '../rrf.js';
import { CitationBuilder } from '../citation.js';
import { HybridRAGRetriever } from '../hybrid-retriever.js';
import { ITenantContext } from '@metaos/core';

describe('Hybrid RAG Engine & Knowledge Platform Suite', () => {
  it('DocumentParserRegistry parses text documents and extracts metadata', async () => {
    const rawContent = '# Media Buyer Guidelines\nAlways verify inventory stock before scaling ad budgets beyond $500/day.';
    const result = await DocumentParserRegistry.parse(rawContent, 'MARKDOWN', 'media_buyer_sop.md');

    assert.equal(result.fileType, 'MARKDOWN');
    assert.equal(result.title, 'media_buyer_sop.md');
    assert.ok(result.wordCount > 5);
  });

  it('TextChunker performs deterministic sliding window chunking with overlap', () => {
    const text = 'Word '.repeat(600); // 600 words (~3000 chars)
    const chunks = TextChunker.chunk(text, { chunkSizeTokens: 200, overlapTokens: 20 });

    assert.ok(chunks.length > 1);
    assert.equal(chunks[0].chunkIndex, 0);
    assert.equal(chunks[1].chunkIndex, 1);
    assert.ok(chunks[0].tokenCount > 0);
  });

  it('MockEmbeddingProvider generates 1536-dim deterministic vectors with high cache hit rate', async () => {
    const provider = new MockEmbeddingProvider();
    const vec1 = await provider.generateEmbedding('Ad fatigue scaling rules');
    const vec2 = await provider.generateEmbedding('Ad fatigue scaling rules');

    assert.equal(vec1.length, 1536);
    assert.deepEqual(vec1, vec2);
    assert.ok(provider.getCacheHitRate() > 0.95);
  });

  it('ReciprocalRankFusion fuses dense and sparse ranks correctly using k=60', () => {
    const dense = [
      { id: 'chunk_A', score: 0.9, content: 'Doc A' },
      { id: 'chunk_B', score: 0.8, content: 'Doc B' }
    ];
    const sparse = [
      { id: 'chunk_B', score: 0.85, content: 'Doc B' },
      { id: 'chunk_C', score: 0.7, content: 'Doc C' }
    ];

    const fused = ReciprocalRankFusion.fuse(dense, sparse);
    assert.equal(fused.length, 3);
    // Chunk B appeared in both list top ranks, so it should rank highest in RRF
    assert.equal(fused[0].id, 'chunk_B');
  });

  it('CitationBuilder attaches source attribution badges to contexts', () => {
    const badge = CitationBuilder.buildCitationBadge({
      documentId: 'doc_1',
      documentTitle: 'SOP_2024.pdf',
      chunkId: 'chunk_12',
      confidenceScore: 0.942
    });

    assert.ok(badge.includes('SOP_2024.pdf'));
    assert.ok(badge.includes('Chunk #chunk_12'));
    assert.ok(badge.includes('94.2%'));
  });

  it('HybridRAGRetriever retrieves ranked chunks under 100ms with citations', async () => {
    const retriever = new HybridRAGRetriever();
    const ctx: ITenantContext = { tenantId: 'tenant_acme', userId: 'u1', userRole: 'ADMIN', correlationId: 'c_rag_1' };

    const res = await retriever.retrieve(ctx, 'How to handle ad fatigue?', { topK: 3 });

    assert.equal(res.tenantId, 'tenant_acme');
    assert.ok(res.results.length > 0);
    assert.ok(res.results[0].citationBadge.includes('Source:'));
    assert.ok(res.retrievalLatencyMs < 100, `Target sub-100ms retrieval missed: ${res.retrievalLatencyMs}ms`);
  });
});
