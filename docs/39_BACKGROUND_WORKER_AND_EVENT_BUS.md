# METAOS Master System Architecture Specification: Background Worker Pools & Event Bus

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-39-WORKERS-EVENT-BUS`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Asynchronous Job Processing & Distributed Event Architecture Standard  

---

## 1. Executive Summary
The Background Worker & Event Bus Subsystem (`@metaos/workflow-engine/workers`) forms the asynchronous execution backbone of METAOS. Utilizing Redis Streams, NATS messaging, and BullMQ worker queues, the system decouples client API request handling from long-running data ingestion, vector embedding indexing, multi-agent reasoning loops, and external platform webhooks. It enforces distributed locking (`redlock`), priority job queues, dead-letter queue (DLQ) recovery, auto-scaling worker pools, and sub-10ms event distribution.

---

## 2. Event Bus & Worker Queue Topology

```mermaid
graph TD
    subgraph Event Publishers
        APIHandlers[Next.js Edge API Gateway]
        WebhookIngest[Webhook Receiver API]
        SyncEngine[Data Synchronization Engine]
    end

    subgraph Messaging & Queue Infrastructure
        EventStream[NATS / Redis Event Stream Broker]
        BullMQQueues[BullMQ Priority Job Queue Pool]
    end

    subgraph Dedicated Worker Execution Pools
        PoolSync[Ingestion & Delta Sync Worker Pool]
        PoolAI[Multi-Agent Reasoning Worker Pool]
        PoolMedia[Multimodal Video/OCR Processing Pool]
        PoolWebhooks[Idempotent Webhook Processing Pool]
    end

    subgraph Target Data Stores
        PostgreSQL[(PostgreSQL Primary DB)]
        VectorDB[(pgvector Embedding Store)]
        DLQStore[Dead Letter Queue Table]
    end

    APIHandlers --> EventStream
    WebhookIngest --> EventStream
    SyncEngine --> EventStream

    EventStream --> BullMQQueues
    BullMQQueues -- Priority 1: High --> PoolAI
    BullMQQueues -- Priority 2: Normal --> PoolWebhooks
    BullMQQueues -- Priority 3: Low --> PoolSync
    BullMQQueues -- Priority 4: Background --> PoolMedia

    PoolSync --> PostgreSQL
    PoolAI --> VectorDB
    PoolWebhooks --> PostgreSQL
    PoolMedia --> VectorDB

    PoolSync -- Failed 5 Retries --> DLQStore
    PoolAI -- Failed 5 Retries --> DLQStore
```

---

## 3. Dedicated Queue Classifications & Priority Schedules

| Queue Name | Priority Level | Max Worker Concurrency | Job Retention TTL | DLQ Policy |
| :--- | :---: | :---: | :---: | :--- |
| `queue_ai_reasoning` | High (P1) | 100 Workers | 24 Hours | Retries 3x, then DLQ |
| `queue_webhooks` | High (P1) | 200 Workers | 7 Days | Retries 5x, then DLQ |
| `queue_delta_sync` | Medium (P2) | 50 Workers | 48 Hours | Retries 5x, then DLQ |
| `queue_bulk_ingest` | Low (P3) | 20 Workers | 7 Days | Resumable Checkpoints |
| `queue_multimodal` | Low (P3) | 15 Workers | 24 Hours | Retries 2x, then DLQ |

---

## 4. Distributed Locking & Idempotency Guarantees
- **Redlock Algorithm**: Distributed resources (such as active campaign mutation triggers or merchant sync locks) enforce multi-node Redis locks using `redlock` with automatic 30-second lease expirations.
- **Job Deduplication**: BullMQ jobs enforce unique `jobId` keys derived from `[tenant_id]:[entity_type]:[entity_id]:[event_timestamp]`, guaranteeing zero duplicate job executions.

---

## 5. References to Related Documents
- [02_SYSTEM_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/02_SYSTEM_ARCHITECTURE.md)
- [06_BACKEND_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/06_BACKEND_ARCHITECTURE.md)
- [12_SYNCHRONIZATION_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/12_SYNCHRONIZATION_ENGINE.md)
- [13_WEBHOOK_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/13_WEBHOOK_ENGINE.md)
