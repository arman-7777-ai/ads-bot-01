# METAOS Engineering Milestone Contract: Milestone 06

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Milestone ID**: `MILESTONE_06`  
**Milestone Title**: Knowledge Base, RAG System & Ingestion Pipeline  
**Contract Status**: Baseline Approved Implementation Contract  
**Estimated Complexity**: 7 / 10  

---

## 1. Executive Summary
Milestone 06 delivers the Enterprise Hybrid RAG Engine (`@metaos/rag-engine`) and Knowledge Ingestion Pipeline. It builds sparse TSVector lexical search, dense `pgvector` HNSW vector search, Reciprocal Rank Fusion (RRF) re-ranking, document chunking pipelines (PDF, DOCX, CSV), and source citation tracking.

---

## 2. Implementation Scope & Deliverables
- Knowledge document chunking and vector embedding pipeline.
- Hybrid search SQL function combining TSVector ranks with `pgvector` cosine similarity.
- RRF re-ranking module ($k=60$) advancing top-5 knowledge chunks to prompt context.
- Citation tracking system formatting source badges in output.

---

## 3. Required Architecture References
- [22_RAG_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/22_RAG_ENGINE.md)
- [23_KNOWLEDGE_LIBRARY_AND_PIPELINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/23_KNOWLEDGE_LIBRARY_AND_PIPELINE.md)

---

## 4. Acceptance Criteria & Definition of Done
1. Document ingestion uploads PDF/DOCX, extracts text, generates embeddings, and saves chunks in `pgvector`.
2. Hybrid search queries return relevant brand SOP chunks in < 80ms.
3. RAG context injection attaches valid source citation metadata.

---

## 5. References to Related Documents
- [MILESTONE_05.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/MILESTONE_05.md)
- [22_RAG_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/22_RAG_ENGINE.md)
