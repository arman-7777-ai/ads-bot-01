# METAOS Master System Architecture Specification: Enterprise Webhook Platform

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-13-WEBHOOK-ENGINE`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Enterprise Webhook Ingestion & Dead-Letter Queue Architecture Standard  

---

## 1. Executive Summary
This document specifies the architecture for the Enterprise Webhook Engine (`@metaos/webhook-engine`). Designed to handle high-throughput, real-time event streams from Shopify, Meta Ads, and future integrations (Stripe, Klaviyo, TikTok), the engine guarantees zero-data-loss ingestion, cryptographic signature verification, sub-10ms receiver response times, Redis-backed deduplication, idempotency enforcement, and automated Dead-Letter Queue (DLQ) recovery workflows.

---

## 2. Distributed Webhook Pipeline Architecture

```mermaid
graph TD
    subgraph External Platforms
        ShopifyWebhooks[Shopify Webhook Stream]
        MetaWebhooks[Meta Ads Webhook Stream]
        FutureWebhooks[Other Provider Webhooks]
    end

    subgraph Edge Receiver Layer
        ReceiverEndpoint[Serverless Webhook Receiver API /api/webhooks/*]
        CryptoVerifier[HMAC Signature Verifier Engine]
    end

    subgraph Deduplication & Buffer Layer
        DeduplicationStore[Redis Bloom Filter & Deduplication Store]
        WebhookQueue[BullMQ Webhook Processing Queue]
    end

    subgraph Worker & Delivery Execution
        WebhookWorker[Distributed Webhook Worker Process]
        EventBusPublisher[Event Bus Event Publisher]
        DLQStore[Dead Letter Queue DLQ Storage]
    end

    subgraph Target Persistence
        DB[(PostgreSQL Database)]
    end

    ShopifyWebhooks --> ReceiverEndpoint
    MetaWebhooks --> ReceiverEndpoint
    FutureWebhooks --> ReceiverEndpoint

    ReceiverEndpoint --> CryptoVerifier
    CryptoVerifier -- "Signature Valid" --> DeduplicationStore
    CryptoVerifier -- "Invalid Signature" --> Reject[Return 401 Unauthorized]

    DeduplicationStore -- "New Event ID" --> WebhookQueue
    DeduplicationStore -- "Duplicate Event ID" --> Drop[Return 200 OK - Duplicate Dropped]

    WebhookQueue --> WebhookWorker
    WebhookWorker -- "Success" --> EventBusPublisher
    WebhookWorker -- "Success" --> DB
    WebhookWorker -- "Failed 5 Retries" --> DLQStore
```

---

## 3. Cryptographic Signature Verification Contracts

Every webhook request undergoes mandatory signature verification prior to payload parsing:

- **Shopify Webhooks**: Verified against app secret using HMAC SHA-256 (`X-Shopify-Hmac-SHA256`).
- **Meta Webhooks**: Verified against app secret using HMAC SHA-256 (`X-Hub-Signature-256`).
- **Timing Attack Defense**: Signature comparisons MUST utilize constant-time comparison functions (`crypto.timingSafeEqual`).

---

## 4. Sub-Second Ingestion & Deduplication Protocol

To prevent blocking external platform webhook dispatchers, the Edge Receiver executes a strict sub-second contract:

1. **Receiver Protocol**:
   - Receive HTTP POST request.
   - Verify cryptographic signature.
   - Check Redis event ID deduplication key (`wh_dedup:[provider]:[event_id]`). If present, return `200 OK` instantly.
   - Enqueue raw JSON payload into BullMQ `webhook_ingestion_queue`.
   - Return `200 OK` immediately (Total Receiver Execution Time < 15ms).

2. **Deduplication Key TTL**: Event IDs remain in Redis for 7 days (`TTL = 604,800s`) to prevent replay attacks.

---

## 5. Dead-Letter Queue (DLQ) & Failure Recovery Protocol

```mermaid
sequenceDiagram
    autonumber
    participant Worker as Webhook Worker
    participant DB as PostgreSQL DB
    participant DLQ as Dead Letter Queue Storage
    participant Alert as Alerting Service

    Worker->>DB: Process Webhook Job Execution
    DB-->>Worker: Database Connection Error (Transient)
    Worker->>Worker: Enqueue Retry 1 with Exponential Backoff (10s)
    Worker->>DB: Process Retry Attempt
    DB-->>Worker: Database Lock Timeout Error (Persistent Failure)
    Worker->>Worker: Exhaust All 5 Retry Attempts
    Worker->>DLQ: Move Job to `webhook_dlq` Table + Save Payload & Stack Trace
    Worker->>Alert: Emit High-Priority System Alert
    DLQ-->>Worker: Admin Inspects & Triggers Resubmit API (/api/v1/admin/dlq/replay)
```

1. **Retry Strategy**: Failed webhook jobs retry up to 5 times with exponential backoff ($10s, 30s, 2m, 10m, 1h$).
2. **DLQ Storage**: Jobs failing all 5 retries move to the `webhook_dlq` table, preserving raw request headers, payload body, error stack trace, and timestamp.
3. **Replay Engine**: Admins can inspect failed webhooks and trigger batch replay via API or Admin UI.

---

## 6. Security, Tenant Isolation & Audit Logging

- **Tenant Routing**: Webhooks are bound to `tenant_id` upon payload inspection by looking up the store domain or Meta Ad Account ID in the `connector_accounts` cache.
- **Audit Trails**: Every processed webhook logs an entry in `webhook_audit_logs` tracking `event_id`, `topic`, `tenant_id`, `processing_duration_ms`, and `status`.

---

## 7. References to Related Documents
- [08_CONNECTOR_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/08_CONNECTOR_ENGINE.md)
- [09_META_CONNECTOR.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/09_META_CONNECTOR.md)
- [10_SHOPIFY_CONNECTOR.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/10_SHOPIFY_CONNECTOR.md)
- [12_SYNCHRONIZATION_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/12_SYNCHRONIZATION_ENGINE.md)
