# METAOS Master System Architecture Specification: Knowledge Library & Ingestion Pipeline

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-23-KNOWLEDGE-PIPELINE`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Knowledge Management & Data Processing Pipeline Standard  

---

## 1. Executive Summary
The Knowledge Library & Ingestion Pipeline (`@metaos/rag-engine/knowledge`) governs the lifecycle of merchant brand playbooks, standard operating procedures (SOPs), ad compliance rules, product catalogs, and historical campaign learnings within METAOS. It provides automated document ingestion (PDF, DOCX, Markdown, CSV), chunking, metadata extraction, vector embedding, approval workflows, and source attribution.

---

## 2. End-to-End Knowledge Ingestion Pipeline

```mermaid
graph TD
    SourceDoc[Upload Document - PDF, DOCX, Markdown] --> Extractor[Stage 1: Document Extractor & Text Cleaner]
    Extractor --> Sanitizer[Stage 2: PII Redactor & Metadata Extractor]
    Sanitizer --> ChunkEngine[Stage 3: Semantic Chunking Engine]
    ChunkEngine --> Embedder[Stage 4: Vector Embedder - text-embedding-3-small]
    Embedder --> ApprovalGate{Stage 5: Merchant Approval Gate}

    ApprovalGate -- "Approved" --> VectorDB[(pgvector Embedding Database)]
    ApprovalGate -- "Rejected" --> Quarantine[Quarantine Storage]

    VectorDB --> Attributor[Source Attribution Tracker]
```

---

## 3. Knowledge Document Lifecycle & Metadata Schema

Every ingested knowledge document maintains strict metadata for source attribution and freshness verification:

```typescript
// Shared Knowledge Schema (packages/rag-engine)
export interface IKnowledgeDocument {
  id: string;
  tenantId: string;
  title: string;
  category: "BRAND_SOP" | "PRODUCT_PLAYBOOK" | "AD_POLICY" | "CAMPAIGN_GUIDE";
  sourceUrl?: string;
  mimeType: string;
  fileSizeBytes: number;
  approvalStatus: "DRAFT" | "PENDING_REVIEW" | "APPROVED" | "ARCHIVED";
  version: number;
  authorUserId: string;
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 4. Source Attribution & Citation Enforcement
When sub-agents retrieve knowledge chunks during reasoning, the output formatter automatically attaches clickable citation badges (`[Source: Brand_SOP_v2.pdf, Page 4]`) in the workspace UI, ensuring complete transparency for media buyers.

---

## 5. References to Related Documents
- [21_MEMORY_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/21_MEMORY_ENGINE.md)
- [22_RAG_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/22_RAG_ENGINE.md)
- [30_FILE_PROCESSING.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/30_FILE_PROCESSING.md)
