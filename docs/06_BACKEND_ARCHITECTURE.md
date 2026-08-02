# METAOS Master System Architecture Specification: Backend Architecture

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-06-BACKEND`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Backend System Services & Server Architecture Standard  

---

## 1. Executive Summary
This document establishes the comprehensive Backend Architecture for METAOS. Designed for high concurrency, multi-tenant isolation, and fault tolerance, the backend combines stateless Next.js Edge route handlers, distributed asynchronous background workers (BullMQ / Redis), structured API integration adapters (Shopify GraphQL & Meta Graph API), an NATS/Redis Event Bus, and OpenAI streaming response handlers.

---

## 2. Layered Service Architecture

```mermaid
graph TD
    subgraph Gateway & Transport Layer
        RouteHandler[Next.js API Route Handlers / Middleware]
        SSEServer[Server-Sent Events Streaming Server]
    end

    subgraph Application & Business Logic Layer
        AuthContext[Auth & Multi-Tenant RLS Context Provider]
        OrchestratorService[Multi-Agent Orchestrator Service]
        WorkflowService[Workflow Engine Service]
        SyncService[Data Synchronization Service]
    end

    subgraph Domain & Integration Layer
        ShopifyAdapter[Shopify GraphQL / REST Adapter]
        MetaAdapter[Meta Graph API Adapter]
        OpenAIAdapter[OpenAI API Client Adapter]
        VectorAdapter[pgvector Hybrid Search Adapter]
    end

    subgraph Core Infrastructure Layer
        Repository[Typed Repository Data Access Layer]
        EventBusPublisher[Event Bus Publisher / Subscriber]
        WorkerQueue[BullMQ Worker Queue Manager]
    end

    RouteHandler --> AuthContext
    SSEServer --> AuthContext
    AuthContext --> OrchestratorService
    AuthContext --> WorkflowService
    AuthContext --> SyncService
    OrchestratorService --> OpenAIAdapter
    OrchestratorService --> VectorAdapter
    SyncService --> ShopifyAdapter
    SyncService --> MetaAdapter
    WorkflowService --> WorkerQueue
    SyncService --> EventBusPublisher
    Repository --> PrimaryDB[(PostgreSQL)]
```

---

## 3. Core Architectural Patterns

### 3.1 Repository Pattern & Data Access
All database access is encapsulated within typed repositories (e.g. `CampaignRepository`, `ProductRepository`, `TenantRepository`). Repositories enforce PostgreSQL Row-Level Security (RLS) by requiring an explicit `TenantContext` object passed to every operation.

### 3.2 Dependency Injection & Service Contracts
Core services instantiate dependencies via explicit constructor injection or lightweight factory patterns (`createAgentOrchestrator(deps)`). This decouples business logic from external API SDKs and simplifies automated unit/integration testing.

### 3.3 Event-Driven Worker Architecture
Long-running background operations (ingestion syncs, multi-agent reasoning, video frame processing) publish typed events to the NATS/Redis Event Bus. BullMQ worker nodes consume jobs asynchronously, executing tasks outside the web gateway request path.

---

## 4. Resilience, Retry & Circuit Breaker Policies

```mermaid
stateDiagram-v2
    [*] --> Closed: Normal Operation
    Closed --> Open: Error Rate > 10% (60s window)
    Open --> HalfOpen: Sleep 30s probe timer expires
    HalfOpen --> Closed: Probe Request Succeeds
    HalfOpen --> Open: Probe Request Fails
```

1. **Circuit Breakers**: External integrations (Shopify GraphQL, Meta Graph API) utilize circuit breakers (`opossum`). If 5xx errors exceed 10% within a 60-second window, the circuit trips to `OPEN`, serving cached metrics instead of throwing unhandled exceptions.
2. **Exponential Backoff with Jitter**: Failed external API calls or queue jobs retry up to 5 times using formula: $t_{delay} = \min(t_{max}, t_{base} \times 2^{attempt}) \pm \text{jitter}$.
3. **Idempotency Locks**: Redis distributed locks (`redlock`) ensure that concurrent webhooks or sync triggers do not double-process transactions.

---

## 5. Streaming & Real-Time SSE Architecture

Interactive AI outputs and workspace notifications stream over Server-Sent Events (SSE):

- **Endpoint Protocol**: `GET /api/v1/chat/stream?conversation_id=[id]`
- **Header Enforcements**: `Content-Type: text/event-stream`, `Cache-Control: no-cache`, `Connection: keep-alive`.
- **Payload Frame Structure**:
  ```json
  event: message_delta
  data: {
    "message_id": "msg_9941a",
    "delta_text": "Evaluating ad fatigue on #campaign:441...",
    "widget_payload": null
  }

  event: widget_render
  data: {
    "widget_type": "AD_FATIGUE_CARD",
    "widget_payload": { "campaign_id": "441", "ctr_drop_percent": 18.4 }
  }
  ```

---

## 6. Security, Logging & Telemetry

1. **OpenTelemetry Tracing**: Every incoming backend request generates a `trace_id` propagated through event bus queues and sub-agent tool calls.
2. **Structured Logging**: JSON logs generated via `pino` containing `timestamp`, `level`, `tenant_id`, `trace_id`, and `module`.
3. **Secret Redaction**: Automatic Regex redaction patterns scrub OAuth tokens, API keys, and customer emails from log outputs.

---

## 7. References to Related Documents
- [02_SYSTEM_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/02_SYSTEM_ARCHITECTURE.md)
- [05_DATABASE_SCHEMA.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/05_DATABASE_SCHEMA.md)
- [07_FRONTEND_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/07_FRONTEND_ARCHITECTURE.md)
