# METAOS Master System Architecture Specification: Enterprise Synchronization Engine

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-12-SYNC-ENGINE`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Enterprise Data Synchronization & Pipeline Architecture Standard  

---

## 1. Executive Summary
This document specifies the architecture for the Enterprise Synchronization Engine (`@metaos/sync-engine`). Serving as the backbone for all data movement, initial store imports, incremental delta syncs, conflict resolution, and background state tracking, the engine guarantees data consistency across Shopify e-commerce data and Meta Ads marketing metrics. Built with BullMQ queues, Redis state checkpoints, and PostgreSQL row-level isolation, the engine supports parallel batch processing, resumable sync checkpoints, soft-delete propagation, and zero-data-loss recovery.

---

## 2. Distributed Synchronization Pipeline Blueprint

```mermaid
graph TD
    subgraph Trigger & Scheduling Layer
        CronTrigger[Scheduled Cron Job]
        WebhookTrigger[Real-time Webhook Event]
        ManualTrigger[User-Initiated Re-sync]
    end

    subgraph State & Checkpoint Control
        SyncStateStore[Redis Checkpoint & Lock Store]
        QueueManager[BullMQ Sync Job Queue]
    end

    subgraph Pipeline Processing Stages
        Extract[Stage 1: Extractor Worker - Paginated Provider API]
        Transform[Stage 2: Transformer Worker - Schema Mapping & Sanitization]
        Conflict[Stage 3: Conflict Resolver - Version & Timestamp Match]
        Load[Stage 4: Loader Worker - Batch Postgres Upsert & Vector Vectorizing]
    end

    subgraph Target Persistence
        DB[(PostgreSQL Primary DB)]
        VectorDB[(pgvector Embedding Store)]
    end

    CronTrigger --> SyncStateStore
    WebhookTrigger --> SyncStateStore
    ManualTrigger --> SyncStateStore

    SyncStateStore --> QueueManager
    QueueManager --> Extract
    Extract --> Transform
    Transform --> Conflict
    Conflict --> Load
    Load --> DB
    Load --> VectorDB
```

---

## 3. Core Synchronization Modes & Lifecycle Strategies

### 3.1 Initial Import (Onboarding Sync)
- **Scope**: Executed when a store or ad account is connected for the first time.
- **Protocol**: Triggers asynchronous bulk exports (Shopify Bulk Operations JSONL; Meta 90-day Insights pagination). Entities process in parallel worker chunks of 1,000 records.
- **Checkpoints**: High-water mark state saved to Redis every 1,000 records (`sync_checkpoint:[tenant_id]:[entity_type]`). Crashed jobs resume from the exact last checkpoint.

### 3.2 Incremental Delta Sync (Routine Maintenance)
- **Scope**: Runs periodically (every 15–60 minutes) to capture updated entities.
- **Protocol**: Issues timestamp-bounded delta queries (`updated_at >= last_sync_timestamp`). Modifies local records using `UPSERT` (`INSERT ... ON CONFLICT DO UPDATE`).

### 3.3 Real-Time Webhook Delta Sync (Sub-Second Ingestion)
- **Scope**: Triggered instantly upon receiving platform webhooks (`orders/create`, `ad_account.campaigns`).
- **Protocol**: Updates target entity record in PostgreSQL and emits an internal Event Bus message (`entity.updated`).

---

## 4. Conflict Resolution & Consistency Guarantees

```mermaid
stateDiagram-v2
    [*] --> IngestedEntity: External Record Ingested
    IngestedEntity --> CheckLocal: Query Local DB Version
    CheckLocal --> LocalExists: Record Exists locally
    CheckLocal --> LocalMissing: Record Missing locally

    LocalMissing --> DirectInsert: Perform INSERT into DB
    LocalExists --> CompareTimestamp: Compare updated_at Timestamps
    CompareTimestamp --> ExternalNewer: External Record is Newer
    CompareTimestamp --> LocalNewer: Local Record is Newer

    ExternalNewer --> PerformUpsert: UPSERT Local Record with External Data
    LocalNewer --> IgnoreUpdate: Discard External Update (Local Win Policy)
```

1. **Last-Write-Wins (LWW) Policy**: When an entity exists both locally and externally, the entity with the greater `updated_at` timestamp takes precedence.
2. **Soft Deletes**: Deletions on external platforms (e.g. deleted Meta Ad or archived Shopify product) mark local records with `deleted_at = NOW()`. Records are retained for 30 days before permanent purging.
3. **Idempotency Guarantee**: All sync loaders execute SQL `UPSERT` statements keyed on `(organization_id, external_id)` ensuring duplicate job executions cause zero side effects.

---

## 5. Metrics, Backpressure & Reliability SLAs

- **Data Recency Target**: Delta data freshness < 15 seconds via webhooks; fallback cron sync < 15 minutes.
- **Backpressure Handling**: If worker queues exceed 5,000 pending items, non-critical background jobs (e.g. historical report generation) pause while order and ad spend syncs execute.

---

## 6. References to Related Documents
- [08_CONNECTOR_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/08_CONNECTOR_ENGINE.md)
- [10_SHOPIFY_CONNECTOR.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/10_SHOPIFY_CONNECTOR.md)
- [13_WEBHOOK_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/13_WEBHOOK_ENGINE.md)
