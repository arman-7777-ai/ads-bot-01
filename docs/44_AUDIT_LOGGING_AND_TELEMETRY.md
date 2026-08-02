# METAOS Master System Architecture Specification: Audit Logging & Telemetry System

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-44-AUDIT-TELEMETRY`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Enterprise Observability, OpenTelemetry & Audit Logging Standard  

---

## 1. Executive Summary
The Audit Logging & Telemetry System (`@metaos/telemetry`) provides end-to-end observability, structured JSON logging, OpenTelemetry distributed tracing, performance metrics collection, and immutable security audit logging across METAOS. It ensures complete transparency into system operations, tracking latency bottlenecks, sub-agent tool calls, vector search accuracy, and external platform mutations.

---

## 2. Distributed Telemetry & Observability Pipeline

```mermaid
graph TD
    subgraph Instrumentation Sources
        WebGateway[Next.js Edge Gateway]
        WorkerService[BullMQ Background Worker]
        AgentEngine[Multi-Agent Supervisor Engine]
    end

    subgraph OpenTelemetry Pipeline
        OTelCollector[OpenTelemetry Collector Daemon]
        LogProcessor[JSON Log Sanitizer & PII Redactor]
    end

    subgraph Monitoring Storage & Visualization
        Datadog[Datadog / New Relic APM Tracing]
        Sentry[Sentry Error Tracking & Crash Logs]
        PostgresAudit[(PostgreSQL Immutable Audit Log Table)]
    end

    WebGateway --> OTelCollector
    WorkerService --> OTelCollector
    AgentEngine --> OTelCollector

    OTelCollector --> LogProcessor
    LogProcessor --> Datadog
    LogProcessor --> Sentry
    LogProcessor --> PostgresAudit
```

---

## 3. Immutable Security Audit Log Schema

Every security-sensitive event (login, OAuth connection, ad budget modification, HITL approval) creates an immutable record in `audit_logs`:

```typescript
// Shared Audit Schema (packages/core)
export interface IAuditLogRecord {
  id: string;
  tenantId: string;
  userId: string;
  action: string; // e.g. "campaign.budget_updated", "connector.shopify_connected"
  resourceType: string; // e.g. "META_AD_SET", "SHOPIFY_STORE"
  resourceId: string;
  ipAddress: string;
  userAgent: string;
  previousStateJson?: Record<string, unknown>;
  newStateJson?: Record<string, unknown>;
  timestamp: Date;
}
```

---

## 4. Key Metrics & OpenTelemetry Spans
- **`metaos.gateway.latency`**: Measures P95 API response times.
- **`metaos.agent.ttft`**: Measures Time-To-First-Token for streaming LLM completions.
- **`metaos.vector.search_duration`**: Measures HNSW vector similarity query latency.
- **`metaos.webhook.processing_time`**: Measures background webhook execution duration.

---

## 5. References to Related Documents
- [06_BACKEND_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/06_BACKEND_ARCHITECTURE.md)
- [42_SECURITY_AND_COMPLIANCE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/42_SECURITY_AND_COMPLIANCE.md)
- [43_COST_AND_TOKEN_TRACKING.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/43_COST_AND_TOKEN_TRACKING.md)
