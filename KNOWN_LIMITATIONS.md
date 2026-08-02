# METAOS Known Technical Limitations & Operational Constraints

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document Status**: Baseline Approved Operational Control File  
**Classification**: Technical Boundaries & Risk Mitigation Matrix  

---

## 1. Executive Summary
This document candidly documents the known technical, platform, API, and architectural limitations of METAOS. Identifying these constraints early ensures defensive engineering, appropriate error handling, and realistic SLA guarantees.

---

## 2. Platform & External API Limitations

### 2.1 Meta Graph API Rate Limits & Data Delays
- **Limitation**: Meta Graph API enforces strict ad-account sliding window rate limits (X-Ad-Account-Usage). Furthermore, Meta ad performance insights metrics (ROAS, Spend, Conversions) can experience reporting attribution delays of 3 to 24 hours.
- **Impact**: Real-time ROAS calculations in METAOS reflect Meta's reporting availability, not instant click-level conversions.
- **Mitigation**: Cache Meta metrics in PostgreSQL; display explicit attribution freshness timestamps (`Last synced 12 mins ago`) in the UI; implement sliding-window rate limiters with exponential backoff.

### 2.2 Shopify GraphQL API Cost Rate Limits
- **Limitation**: Shopify GraphQL API operates on a leaky bucket algorithm with query cost limits (typically 50 to 100 points/sec per shop).
- **Impact**: Bulk ingestion of 50,000+ Shopify products or customer records during initial store connection cannot execute instantaneously.
- **Mitigation**: Utilize Shopify Bulk Operations API (JSONL asynchronous export) for initial store indexing; use delta GraphQL webhooks for real-time incremental updates.

### 2.3 OpenAI API Context Windows & Rate Limits
- **Limitation**: LLMs possess finite context windows (`128k tokens`) and tenant rate limits (TPM / RPM). Passing raw 90-day ad account histories will cause context overflow or extreme latency.
- **Impact**: Prompts must be dynamically token-budgeted and summarized.
- **Mitigation**: Implement strict context budgeting (`docs/24_CONTEXT_SYSTEM.md`), RAG embedding retrieval, and pre-aggregated metric summaries before injecting data into LLM prompts.

---

## 3. System Architecture & Performance Boundaries

| Subsystem Area | Known Limitation | Boundary Threshold | Mitigating Architectural Pattern |
| :--- | :--- | :--- | :--- |
| **Vector Search** | `pgvector` HNSW search latency increases beyond 10M rows without partitioning | 10M vectors per DB node | Tenant-partitioned vector tables + Redis vector cache |
| **Real-Time Streaming** | WebSocket connections per server node bounded by memory | 10,000 active WS | Scaled Redis Pub/Sub WS Gateway |
| **Ad Mutation Safety** | High risk of unauthorized budget runaway | > 25% or > $250 modification | Mandatory Human-in-the-Loop UI Modal |
| **Multimodal OCR** | Video ad frame extraction requires CPU/GPU decoding compute | Max 60s ad videos | Async background FFmpeg video processing pool |

---

## 4. Operational Risk Mitigation Protocol
1. **Graceful Degradation**: If external API limits are reached, METAOS automatically falls back to offline cached analytics and notifies the user with a degraded status indicator.
2. **User Visibility**: Technical limitations (such as Meta reporting delays) are communicated transparently in the user interface alongside data visualizer cards.

---

## 5. References to Related Documents
- [DECISIONS.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/DECISIONS.md)
- [PROJECT_RULES.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/PROJECT_RULES.md)
- [PRODUCTION_READINESS.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/PRODUCTION_READINESS.md)
