# METAOS Master System Architecture Specification: Product Requirements Document (PRD)

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-01-PRD`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Product Requirements & Functional Specification Standard  

---

## 1. Executive Summary
This Product Requirements Document (PRD) provides the exhaustive functional, analytical, user interface, operational, and non-functional specifications for METAOS. METAOS serves media buyers and e-commerce founders by uniting real-time store metrics (Shopify) and ad performance data (Meta Ads) into an AI-orchestrated operational workspace. This document specifies the exact functional capabilities, performance criteria, user workflows, and system constraints required to build a 100,000+ line enterprise codebase.

---

## 2. Scope & Core Product Pillars

```mermaid
graph TD
    PRD[METAOS Product Requirements] --> Pillar1[1. Data Connectors & Delta Sync Engine]
    PRD --> Pillar2[2. Multi-Agent AI Intelligence & Safety]
    PRD --> Pillar3[3. Workspace UI, Dynamic Widgets & Mention Engine]
    PRD --> Pillar4[4. Workflows & Campaign Pipeline Engine]
    PRD --> Pillar5[5. Security, Multi-Tenancy & Telemetry]
```

### In Scope
- Real-time ingestion of Shopify orders, inventory, products, and customer LTV metrics.
- Ingestion and management of Meta Ads campaigns, ad sets, ads, insights, and creative assets.
- Multi-agent collaboration featuring Supervisor, Media Buyer, Analyst, Creative Auditor, and Self-Reflection sub-agents.
- Multi-tenant organization isolation, role-based access control (RBAC), token usage tracking, and audit logging.

---

## 3. Functional Requirements (FR)

### FR-1: Shopify Connector & E-Commerce Data Engine
- **FR-1.1 Store Authentication**: Support Shopify OAuth 2.0 connection flow storing encrypted offline access tokens.
- **FR-1.2 Catalog Sync**: Ingest products, variants, SKUs, inventory counts, cost of goods sold (COGS), and product images.
- **FR-1.3 Order & LTV Analytics**: Ingest historic and real-time orders, calculate average order value (AOV), customer acquisition cost (CAC) payback period, and 30/60/90-day LTV.
- **FR-1.4 Webhook Ingestion**: Idempotent processing of Shopify webhooks (`orders/create`, `products/update`, `inventory_levels/connect`).

### FR-2: Meta Ads Connector & Marketing Engine
- **FR-2.1 Account Authentication**: Meta System User / OAuth authentication managing multiple Meta Ad Accounts, Pixels, and Pages.
- **FR-2.2 Campaign Hierarchy Sync**: Real-time fetching of Campaigns, Ad Sets, Ads, Ad Creatives, Custom Audiences, and Pixels.
- **FR-2.3 Performance Metrics**: Fetch granular insights across spend, impressions, clicks, CTR, CPC, CPM, purchases, purchase value, ROAS, and cost-per-action (CPA).
- **FR-2.4 Mutation Operations**: Programmatic budget scaling, bid adjustment, campaign pausing/activating, and ad set creation subject to safety guardrails.

### FR-3: AI Multi-Agent & Orchestration Engine
- **FR-3.1 Intent Parsing**: Supervisor Agent parses user queries and decomposes complex prompts into structured execution sub-plans.
- **FR-3.2 Specialized Sub-Agents**:
  - *Media Buyer Agent*: Analyzes CPA, ROAS, budget allocation, and target scaling opportunities.
  - *E-Com Analyst Agent*: Synthesizes store profit margins, inventory depletion rates, and customer LTV.
  - *Creative Auditor Agent*: Audits ad visual copy, CTR degradation, and ad fatigue scoring.
  - *Compliance Agent*: Checks proposed ad copy against Meta Advertising Standards.
- **FR-3.3 Self-Reflection Critic**: Pre-flight verification agent checking proposed ad mutations against safety rules before external API execution.

### FR-4: Conversational Workspace & Interactive UI
- **FR-4.1 Streaming Chat Canvas**: Server-sent events (SSE) streaming chat rendering Markdown, charts, tables, and dynamic interactive cards.
- **FR-4.2 Entity Reference & Mention System**: Interactive parsing of `@product:[sku]`, `#campaign:[id]`, and `/command:[name]` inline in user inputs and AI outputs.
- **FR-4.3 Dynamic Generative Widgets**: Render live interactive visual components (e.g. Budget Adjuster Slider Card, Ad Fatigue Heatmap Card, Creative Copy Variant Card).
- **FR-4.4 Command Palette (`Cmd+K`)**: Modal execution bar enabling instant navigation, search across products/campaigns, and quick workflow triggers.

---

## 4. Non-Functional Requirements (NFR)

### NFR-1: Performance & Latency Targets
- **NFR-1.1 Edge Gateway Latency**: P95 latency < 45ms for cached metadata queries.
- **NFR-1.2 LLM Streaming Response**: Time-To-First-Token (TTFT) < 600ms via SSE streaming.
- **NFR-1.3 Webhook Throughput**: Ingest and queue 5,000 webhook events/sec without packet drop.

### NFR-2: Scalability & Capacity
- **NFR-2.1 Concurrent Workspaces**: Scale to 10,000 concurrent active workspace sessions.
- **NFR-2.2 Vector Search Scale**: Support hybrid HNSW vector search across 50,000,000 product/campaign embeddings.

### NFR-3: Security & Multi-Tenancy
- **NFR-3.1 Data Isolation**: Enforce PostgreSQL Row-Level Security (RLS) bound to `tenant_id` on all database reads/writes.
- **NFR-3.2 Secret Vaulting**: AES-256-GCM envelope encryption for store keys and Meta access tokens.

---

## 5. End-to-End User Workflows

```mermaid
sequenceDiagram
    autonumber
    actor MB as Media Buyer
    participant UI as Workspace UI
    participant GW as Edge Gateway
    participant Sup as Supervisor Agent
    participant Critic as Self-Reflection Critic
    participant Meta as Meta Graph API

    MB->>UI: Types: "Scale budget on #campaign:9941 by 20%"
    UI->>GW: POST /api/v1/chat (SSE Stream)
    GW->>Sup: Route to Supervisor Agent
    Sup->>Sup: Identify Media Buyer Agent Task
    Sup->>Critic: Submit Proposed Action (Increase Budget +20%)
    Critic->>Critic: Verify Safety Limits (Spend < $250 cap? YES)
    Critic-->>Sup: Safety Approved
    Sup->>Meta: PATCH /v20.0/adsets/9941 (daily_budget)
    Meta-->>Sup: 200 OK (Updated)
    Sup-->>UI: Stream Response + Confirmation Card
    UI-->>MB: Render Interactive Success Card
```

---

## 6. Edge Cases & Risk Mitigation

| Risk / Edge Case | System Impact | Mitigation Strategy |
| :--- | :--- | :--- |
| **Shopify API Rate Exceeded** | Sync delays during sales events | Shift to JSONL Bulk Operations API; enqueue background retry backoff |
| **Meta Ad Account Suspension** | Invalidation of access tokens | Webhook alert to user; degrade UI to read-only historical analytics |
| **Hallucinated Ad Modifications** | Unauthorized ad spend changes | Enforce `json_schema` strict outputs + mandatory Self-Reflection Critic check |

---

## 7. Acceptance Criteria & Validation Matrix
1. **Multi-Store Connect**: User can connect 1+ Shopify stores and 1+ Meta Ad Accounts within 60 seconds.
2. **Context Resolution**: Typing `@product:shoes` resolves to exact SKU, price, inventory, and historical ROAS within 100ms.
3. **Budget Safety Cap**: Any AI recommendation attempting to increase ad budget beyond $250 MUST trigger an interactive human-in-the-loop approval modal.

---

## 8. References to Related Documents
- [00_PROJECT_VISION.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/00_PROJECT_VISION.md)
- [02_SYSTEM_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/02_SYSTEM_ARCHITECTURE.md)
- [05_DATABASE_SCHEMA.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/05_DATABASE_SCHEMA.md)
