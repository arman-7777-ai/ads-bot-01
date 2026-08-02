# METAOS Master System Architecture Specification: Context Engine & Token Budgeting

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-24-CONTEXT-SYSTEM`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Context Assembly & Token Budgeting Architecture Standard  

---

## 1. Executive Summary
The Context System (`@metaos/context-engine`) synthesizes multi-source data (Shopify store metrics, Meta Ads campaigns, user chat history, RAG knowledge chunks, and agent instructions) into a optimized, token-budgeted prompt context window. Designed to prevent context window overflow, reduce LLM latency, and eliminate token waste, the Context Engine enforces strict allocation algorithms across all sub-agent calls.

---

## 2. Context Window Allocation Topology

```mermaid
pie title Token Budget Allocation per Sub-Agent Prompt (Max 16,000 Tokens)
    "Base System Prompt & Agent Role" : 1500
    "Target Entity Context (@product / #campaign)" : 4000
    "Shopify & Meta Live Metrics Summary" : 3500
    "Retrieved Memory & RAG Knowledge" : 3000
    "Recent Conversation History (Buffer)" : 2500
    "Reserved Completion Budget (Output)" : 1500
```

---

## 3. Dynamic Token Budgeting & Pruning Algorithm

1. **Token Allocation Ceiling**: Every prompt assembly initializes with a hard token budget cap ($T_{max}$, e.g. 16,000 tokens).
2. **Priority-Based Pruning**: If raw assembled context exceeds $T_{max}$, the context pruner truncates content according to a strict priority hierarchy:

```
[Priority 1: Base System Prompt & Safety Rules] -> NEVER TRUNCATE
  [Priority 2: Target Entity Snapshot (@product / #campaign)] -> NEVER TRUNCATE
    [Priority 3: Structured Tool Schemas & Direct Instructions] -> NEVER TRUNCATE
      [Priority 4: Live Analytics & Performance Metrics] -> SUMMARIZE IF NEEDED
        [Priority 5: Retrieved RAG Knowledge Chunks] -> PRUNE LOWEST RELEVANCE
          [Priority 6: Old Conversation Chat Messages] -> TRUNCATE OLDEST FIRST
```

---

## 4. References to Related Documents
- [14_AGENT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/14_AGENT_SYSTEM.md)
- [21_MEMORY_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/21_MEMORY_ENGINE.md)
- [25_PRODUCT_AND_CAMPAIGN_CONTEXT_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/25_PRODUCT_AND_CAMPAIGN_CONTEXT_ENGINE.md)
