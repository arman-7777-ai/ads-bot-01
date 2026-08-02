# METAOS Centralized Service & Microservice Registry

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document Status**: Baseline Approved Operational Control File  
**Classification**: Runtime Service Architecture & Infrastructure Topology  

---

## 1. Executive Summary
The Service Registry cataloging all runtime services, background workers, event queues, external APIs, and database instances operating within the METAOS ecosystem. It defines service contracts, communication protocols, port assignments, health check endpoints, and SLA targets.

---

## 2. Distributed Runtime Topology

```mermaid
graph LR
    subgraph Edge & Gateway
        EdgeGW[Vercel Edge Gateway / Next.js Middleware]
    end

    subgraph Service Mesh & Workers
        AppServer[Next.js App Server API Node]
        SyncWorker[Shopify/Meta Sync Worker Service]
        AIWorker[Multi-Agent Reasoning Worker Service]
        WebhookIngest[Webhook Receiver Service]
    end

    subgraph Messaging & Storage
        EventBus[NATS / Redis Event Stream]
        Queue[BullMQ Job Queues]
        PrimaryDB[(PostgreSQL Primary)]
        VectorDB[(pgvector Cluster)]
        Cache[(Redis Cache Cluster)]
    end

    EdgeGW --> AppServer
    EdgeGW --> WebhookIngest
    AppServer --> Queue
    WebhookIngest --> EventBus
    EventBus --> SyncWorker
    Queue --> AIWorker
    SyncWorker --> PrimaryDB
    AIWorker --> VectorDB
    AIWorker --> Cache
```

---

## 3. Registered Microservices & Infrastructure Component Inventory

| Service Key | Service Name | Runtime Protocol | Port / Binding | Primary Responsibility | SLA / Health Check |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `SVC-WEB-01` | Workspace Web App | HTTPS / HTTP2 | `:3000` | Next.js Server-Side Rendering & Client UI | `/api/health/liveness` (99.95%) |
| `SVC-GW-01` | Edge API Gateway | HTTPS / WSS | Edge Routing | Rate limiting, Auth validation, WS termination | `/api/health/edge` (99.99%) |
| `SVC-WRK-SYNC`| Ingestion Worker | Background Task| `BullMQ Worker` | Delta syncing Shopify & Meta entities | Health Heartbeat (99.90%) |
| `SVC-WRK-AI` | Agent Worker Service| Background Task| `BullMQ Worker` | Multi-agent reasoning loops & tool execution | Health Heartbeat (99.90%) |
| `SVC-ING-HOOK`| Webhook Ingestion | HTTPS (Serverless)| `/api/webhooks/*`| Webhook verification & Redis queuing | `/api/webhooks/health` (99.99%) |
| `SVC-DB-POSTGRES`| Primary PostgreSQL| TCP / SQL | `:5432` | Relational storage & Row-Level Security | `pg_isready` (99.99%) |
| `SVC-DB-VECTOR` | Vector DB Engine | TCP / SQL | `:5432 (pgvector)`| Embeddings storage & HNSW similarity search | Vector Query Latency <80ms |
| `SVC-CACHE-REDIS`| Redis Cluster | TCP / RESP | `:6379` | Key-value cache, pub/sub, rate limit buckets| `PING` -> `PONG` (99.99%) |

---

## 4. Service Interfaces & Communication Contracts

### 4.1 Synchronous Communication (HTTP / gRPC)
- **Format**: JSON over HTTPS / REST API / GraphQL.
- **Header Enforcements**:
  - `X-Tenant-ID`: Mandatory multi-tenant context boundary header.
  - `X-Correlation-ID`: OpenTelemetry trace propagation ID.
  - `Authorization`: Bearer JWT issued by Auth Service (`Clerk`).

### 4.2 Asynchronous Messaging (Event Bus & BullMQ)
- **Broker**: Redis Streams / NATS.
- **Payload Contract**:
  ```json
  {
    "event_id": "evt_994821a",
    "event_type": "shopify.orders.created",
    "tenant_id": "org_tenant_884",
    "timestamp": "2026-08-01T12:00:00Z",
    "payload": { "order_id": "gid://shopify/Order/5521", "total_price": "149.50" },
    "correlation_id": "corr_331092a"
  }
  ```

---

## 5. Circuit Breaker & Fallback Policy

1. **Failure Threshold**: If an external service dependency (e.g. Meta Graph API) returns 5xx errors exceeding 10% of requests within a 60-second sliding window, the circuit breaker opens (`OPEN` state).
2. **Fallback Execution**: While open, synthetic fallback responses or cached offline data metrics are served.
3. **Recovery Verification**: After 30 seconds, a probe request is issued (`HALF-OPEN` state). Success resets the breaker to `CLOSED`.

---

## 6. References to Related Documents
- [IMPLEMENTATION_PLAN.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/IMPLEMENTATION_PLAN.md)
- [MODULE_REGISTRY.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/MODULE_REGISTRY.md)
- [PRODUCTION_READINESS.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/PRODUCTION_READINESS.md)
