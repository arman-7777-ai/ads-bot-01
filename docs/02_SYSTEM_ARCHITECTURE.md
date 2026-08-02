# METAOS Master System Architecture Specification: Core System Architecture

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-02-ARCH`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: System Topology & Architectural Boundary Standard  

---

## 1. Executive Summary
This document establishes the comprehensive System Architecture for METAOS. Designed as a high-throughput, multi-tenant enterprise SaaS platform, METAOS decouples client presentation from long-running background ingestion, vector indexing, and agentic LLM reasoning. The architecture leverages a TurboRepo monorepo, Next.js App Router for web workspace rendering, a distributed Redis/BullMQ worker queue, a PostgreSQL database with `pgvector` extensions, and an NATS/Redis Event Bus.

---

## 2. Overall Architectural Topology

```mermaid
graph TD
    subgraph Client Layer [Browser & Workspace UI]
        WebClient[Next.js 14 Web Workspace App]
        CommandBar[Mention Engine & Command Palette]
        Widgets[Generative Data Cards & SSE Stream]
    end

    subgraph Gateway & Security Layer
        EdgeGateway[Next.js Edge Middleware / Gateway]
        AuthService[Clerk Multi-Tenant Auth Service]
        RateLimiter[Sliding Window Rate Limiter]
    end

    subgraph Service Mesh & Async Execution
        APIServer[App Server Node - Next.js Route Handlers]
        EventBus[NATS / Redis Event Stream]
        WorkerIngest[Shopify / Meta Ingestion Workers]
        WorkerAI[Multi-Agent Reasoning Workers]
        WorkerWebhooks[Idempotent Webhook Processor]
    end

    subgraph Intelligence Subsystems
        Supervisor[Supervisor Agent Orchestrator]
        Agents[Media Buyer / E-Com Analyst Sub-Agents]
        Critic[Self-Reflection & Safety Guardrails]
        RAG[Hybrid RAG & Vector Search Engine]
    end

    subgraph Persistence & Caching
        PrimaryDB[(PostgreSQL Primary DB)]
        VectorStore[(pgvector Extension)]
        CacheCluster[(Redis Cluster - Caching & Queues)]
    end

    WebClient <--> EdgeGateway
    CommandBar <--> EdgeGateway
    EdgeGateway <--> AuthService
    EdgeGateway <--> RateLimiter
    EdgeGateway <--> APIServer
    APIServer <--> EventBus
    EventBus <--> WorkerIngest
    EventBus <--> WorkerWebhooks
    APIServer <--> WorkerAI
    WorkerAI <--> Supervisor
    Supervisor <--> Agents
    Agents <--> Critic
    Agents <--> RAG
    WorkerIngest <--> PrimaryDB
    RAG <--> VectorStore
    WorkerAI <--> CacheCluster
```

---

## 3. Subsystem Boundaries & Ownership

### 3.1 Workspace UI & Client Boundary
- **Responsibility**: Render interactive streaming chat canvas, dynamic data widgets, `@mention` dropdowns, `/command` palette, and analytics scorecards.
- **Boundaries**: Strictly client-side presentation and local optimistic state. Communicates exclusively with Edge Gateway via HTTPS and SSE streaming endpoints.

### 3.2 Edge API Gateway & Auth Boundary
- **Responsibility**: Validate Clerk JWTs, enforce organization scope, execute sliding-window rate limit checks, and route requests.
- **Boundaries**: Stateless middleware executing at the edge. Rejects unauthorized or rate-exceeded requests before internal service mesh processing.

### 3.3 Event Bus & Background Worker Boundary
- **Responsibility**: Asynchronous event publishing, queue management (BullMQ), webhook ingestion deduplication, delta data syncing, and heavy multi-agent execution.
- **Boundaries**: Decoupled from Next.js serverless route handlers. Maintains independent process scaling pools.

### 3.4 Multi-Agent Intelligence Boundary
- **Responsibility**: Intent breakdown, tool routing, OpenAI API invocations, self-reflection safety auditing, and prompt context budget assembly.
- **Boundaries**: Operates within strict token budgeting caps and JSON Schema output validations. Communicates with data connectors strictly via typed internal interfaces.

### 3.5 Database & Vector Store Boundary
- **Responsibility**: Relational entity storage (Tenants, Stores, Campaigns, Products), vector embedding index (HNSW `pgvector`), and key-value cache/queue state.
- **Boundaries**: Enforces PostgreSQL Row-Level Security (RLS) bound to `tenant_id`. Direct client-side access is explicitly prohibited.

---

## 4. End-to-End System Request Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User as Media Buyer
    participant UI as Next.js Web App
    participant GW as Edge Gateway / Auth
    participant Queue as BullMQ Worker Queue
    participant AI as AI Agent Worker
    participant DB as PostgreSQL + pgvector
    participant Meta as Meta Graph API

    User->>UI: Triggers "Audit Ad Fatigue on #campaign:441"
    UI->>GW: POST /api/v1/agent/task (Bearer JWT)
    GW->>GW: Verify Auth & Tenant RLS Scope
    GW->>Queue: Enqueue Task (`agent_task_queue`)
    GW-->>UI: 202 Accepted (Task ID: `tsk_9921`)
    Queue->>AI: Consume Task Job
    AI->>DB: Query Campaign Metrics & Visual Embeddings
    DB-->>AI: Return Metrics & Vectors
    AI->>AI: Execute Creative Auditor Sub-Agent Analysis
    AI->>Meta: Fetch Live Ad Creative Inspection Data
    Meta-->>AI: 200 OK (Creative Copy & Engagement)
    AI->>DB: Save Audit Scorecard Result
    AI-->>UI: Push SSE Status Update & Render Result Card
    UI-->>User: Display Interactive Ad Fatigue Card
```

---

## 5. Scalability, Reliability & Failover Strategy

### 5.1 Horizontal Scaling Rules
- **Web App Layer**: Stateless Next.js App Router deployed to Vercel Enterprise auto-scaling serverless nodes.
- **Worker Layer**: Independent worker pools (Node.js/TypeScript) scaled based on BullMQ queue depth metrics (`jobs_waiting > 100` triggers auto-scale).
- **Database Layer**: Read-replicas for analytics queries; primary writer instance configured with Multi-AZ automated failover.

### 5.2 Fault Tolerance & Circuit Breakers
- **External API Protection**: External calls to Shopify GraphQL and Meta Graph API wrap in token-bucket circuit breakers. If failure rates exceed 10%, the system drops to offline cached metric views.
- **Dead-Letter Queue (DLQ)**: Failed webhook ingestion jobs retry up to 5 times with exponential backoff before routing to DLQ for admin inspection.

---

## 6. Security & Multi-Tenancy Architecture

1. **Row-Level Security (RLS)**: Enforced at the PostgreSQL connection pool level. Queries automatically append `WHERE tenant_id = current_setting('app.current_tenant_id')`.
2. **Envelope Encryption**: All sensitive OAuth credentials (Shopify Access Tokens, Meta User Tokens) are encrypted using AES-256-GCM envelope encryption backed by AWS/GCP Key Management Service (KMS).

---

## 7. References to Related Documents
- [00_PROJECT_VISION.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/00_PROJECT_VISION.md)
- [01_PRODUCT_REQUIREMENTS.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/01_PRODUCT_REQUIREMENTS.md)
- [03_TECH_STACK.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/03_TECH_STACK.md)
- [05_DATABASE_SCHEMA.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/05_DATABASE_SCHEMA.md)
