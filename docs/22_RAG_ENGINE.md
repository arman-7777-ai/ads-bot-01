# METAOS Master System Architecture Specification: Enterprise Hybrid RAG Engine

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-22-RAG-ENGINE`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Hybrid Retrieval-Augmented Generation Architecture Standard  

---

## 1. Executive Summary
The RAG Engine (`@metaos/rag-engine`) powers high-precision knowledge retrieval across METAOS. By combining sparse lexical search (PostgreSQL Full-Text Search TSQuery) with dense vector semantic search (HNSW indexes on `pgvector`), the engine delivers a Hybrid Retrieval Architecture. It indexes store product catalogs, brand playbooks, ad creative histories, and Meta policy guidelines, re-ranking retrieved knowledge blocks before context injection into sub-agent prompts.

---

## 2. Hybrid Retrieval Architecture Blueprint

```mermaid
graph TD
    UserQuery[User Query / Sub-Agent Search Intent] --> Embedder[Text Embedding Generator - text-embedding-3-small]
    UserQuery --> LexicalSearch[Sparse Search: PostgreSQL Full-Text TSVector]

    Embedder --> DenseSearch[Dense Search: pgvector HNSW Cosine Distance]

    LexicalSearch --> RRF[Reciprocal Rank Fusion - RRF Re-ranker Module]
    DenseSearch --> RRF

    RRF --> CrossEncoder[Stage 2: Cross-Encoder Re-ranker]
    CrossEncoder --> TokenBudgeter[Context Budget Allocator]
    TokenBudgeter --> SubAgentPrompt[Final Formatted RAG Context Block]
```

---

## 3. Chunking, Embedding & Hybrid Ranking Standards

### 3.1 Document Chunking Strategy
- **Text & Playbook Documents**: Recursive Character Text Splitting with `chunk_size = 512` tokens and `chunk_overlap = 64` tokens.
- **Product Catalog Records**: Entity-aware JSON chunking formatting product title, SKU, vendor, price, COGS, and description into a single atomic embedding vector.

### 3.2 Reciprocal Rank Fusion (RRF) Formulation
Combines sparse rank $R_{sparse}(d)$ and dense vector rank $R_{dense}(d)$ into a unified score $S_{RRF}(d)$:

$$S_{RRF}(d) = \frac{1}{k + R_{sparse}(d)} + \frac{1}{k + R_{dense}(d)}$$

*Where $k = 60$. The top 5 highest-scoring documents advance to prompt context assembly.*

---

## 4. Tenant Isolation & Freshness Policies
1. **Multi-Tenant Vector Search**: All `pgvector` HNSW queries enforce strict tenant boundaries:  
   `WHERE tenant_id = 'org_1001' AND (1 - (embedding <=> query_vector)) > 0.75`.
2. **Real-time Index Invalidation**: Updating a product or ad creative automatically triggers background re-embedding and vector replacement within 5 seconds.

---

## 5. References to Related Documents
- [05_DATABASE_SCHEMA.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/05_DATABASE_SCHEMA.md)
- [21_MEMORY_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/21_MEMORY_ENGINE.md)
- [23_KNOWLEDGE_LIBRARY_AND_PIPELINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/23_KNOWLEDGE_LIBRARY_AND_PIPELINE.md)
