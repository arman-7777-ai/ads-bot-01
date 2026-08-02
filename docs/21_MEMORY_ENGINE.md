# METAOS Master System Architecture Specification: Enterprise Memory Engine

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-21-MEMORY-ENGINE`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Multi-Tiered Memory Architecture Standard  

---

## 1. Executive Summary
The Memory Engine (`@metaos/memory-engine`) establishes a multi-tiered, contextual persistence architecture for METAOS. Designed to move beyond simple chat buffers, the Memory Engine maintains 13 specialized memory domains spanning conversation histories, brand guidelines, merchant store performance, historical campaign metrics, customer segments, and execution logs. It incorporates sliding-window context compression, vector embedding recall, and automated summarization.

---

## 2. Multi-Tiered Memory Architecture

```mermaid
graph TD
    subgraph Short-Term & Transient Memory Layer
        ConvMem[1. Conversation Memory - Active Chat Stream]
        WorkMem[2. Working Memory - Scratchpad LLM Execution Context]
        SessMem[3. Session Memory - User Auth & UI State Tokens]
    end

    subgraph Domain & Entity Memory Layer
        BrandMem[4. Brand Memory - Voice, Positioning, Tone Guidelines]
        StoreMem[5. Store Memory - Shopify Catalog & COGS Snapshot]
        CampMem[6. Campaign Memory - Historical Meta ROAS & Scaling Logs]
        ProdMem[7. Product Memory - SKU Margins & Stock Velocity]
        CustMem[8. Customer Memory - LTV & Cohort Retargeting Rules]
    end

    subgraph Long-Term Episodic & Learning Layer
        KnowMem[9. Knowledge Memory - Ingested Playbooks & Rules]
        ExecMem[10. Execution Memory - Historical Action Outcomes]
        LearnMem[11. Learning Memory - Agent Success/Failure Adjustments]
        PrefMem[12. Preference Memory - Merchant Custom Guardrail Preferences]
        HistMem[13. Historical Performance Memory - Long-Term Metrics Time Series]
    end

    ConvMem --> WorkMem
    WorkMem --> EpisodicCompactor[Episodic Memory Compactor & Vectorizer]
    EpisodicCompactor --> CampMem
    EpisodicCompactor --> ExecMem
    EpisodicCompactor --> LearnMem
```

---

## 3. Specialized Memory Domains Specification Matrix

| Memory Domain | Storage Engine | Lifetime | Summarization & Compression Strategy | Access Scope |
| :--- | :--- | :--- | :--- | :--- |
| **Conversation Memory** | Redis / PostgreSQL | Active Session | Sliding Window (Last 20 Messages) | Tenant + User |
| **Working Memory** | Ephemeral Node Memory | Task Run | Purged upon task completion | Sub-Agent |
| **Brand Memory** | PostgreSQL + `pgvector` | Permanent | Embedded as vector chunks for system prompt | Tenant Scope |
| **Store Memory** | PostgreSQL Relational | Real-Time Sync | Incremental Delta Update | Tenant Scope |
| **Campaign Memory** | PostgreSQL + Redis | 365 Days | Daily aggregated ROAS & CPA metrics | Tenant Scope |
| **Product Memory** | PostgreSQL Relational | Real-Time Sync | SKU-level margins & velocity counters | Tenant Scope |
| **Execution Memory** | PostgreSQL Logs | 7 Years | Indexed log of all AI campaign mutations | Tenant + Audit |
| **Learning Memory** | `pgvector` Store | Permanent | Vectorized action outcomes (Success vs Failure) | Global Agent Kernel |

---

## 4. Context Compression & Summarization Protocol
1. **Sliding-Window Buffer**: When chat token count exceeds 4,000 tokens, older messages are summarized by a background worker into an `EpisodicSummary` block.
2. **Episodic Vectorization**: Summaries are embedded into 1536-dim vectors and stored in `episodic_memory` for hybrid semantic retrieval during future workspace queries.

---

## 5. References to Related Documents
- [14_AGENT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/14_AGENT_SYSTEM.md)
- [22_RAG_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/22_RAG_ENGINE.md)
- [24_CONTEXT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/24_CONTEXT_SYSTEM.md)
