# METAOS Production Stabilization — Implementation Priority Roadmap

**Document ID**: `docs/production-readiness/14_IMPLEMENTATION_PRIORITY.md`  
**Classification**: Implementation Priority Specification  
**Status**: Official Production Control File  

---

## 1. Prioritized Remediation Phases

The Production Stabilization Phase is executed across **4 sequential sprint phases**. Creative OS implementation will only commence after Phase 1 and Phase 2 (P0 Critical Blockers) are 100% resolved and certified.

```
[Phase 1: P0 Core Mocks & Security Fixes] ──► [Phase 2: P0 Distributed Queues & Agent Tools]
                                                             │
[Phase 4: P1 Analytics, Realtime SSE & CI] ◄── [Phase 3: P0 Provider Mesh & Failover]
```

---

### Phase 1: P0 Core Connector Mocks & Credential Security (Sprint 1)
- **Target Issues**: `ISSUE-SHOP-01`, `ISSUE-META-01`, `ISSUE-UI-01`
- **Objective**: Purge all hardcoded store revenue ($28,450.00) mock fallbacks, zeroed Graph API fallbacks, and UI token string initializers.
- **Key Deliverables**:
  - Remove hardcoded store metrics from `packages/connector-shopify/src/shopify-connector.ts`.
  - Remove zeroed error swallowing from `packages/connector-meta/src/meta-connector.ts`.
  - Connect `apps/web/app/workspace/page.tsx` state to dynamic `/api/integrations` vault.
- **Verification**: `npx tsc --noEmit`, connector unit test suite.

---

### Phase 2: P0 Distributed Queues & Real-Time Sync (Sprint 2)
- **Target Issues**: `ISSUE-WORK-01`, `ISSUE-SHOP-02`, `ISSUE-META-02`
- **Objective**: Replace in-memory array queues with distributed Redis BullMQ queues and wire live webhook delta sync.
- **Key Deliverables**:
  - Implement real BullMQ `Queue` and `Worker` instances in `packages/webhook-engine/src/queue-topology.ts`.
  - Wire live Shopify webhook delta sync into PostgreSQL `products` and `orders` tables.
  - Implement Meta Ad Creative publishing and campaign budget mutation API endpoints.
- **Verification**: Multi-process queue crash recovery test, live webhook ingestion test.

---

### Phase 3: P0 Provider Mesh & Live Agent Tools (Sprint 3)
- **Target Issues**: `ISSUE-PROV-01`, `ISSUE-AGENT-01`
- **Objective**: Establish vendor-agnostic Provider Mesh and wire live connector tools to specialist agents.
- **Key Deliverables**:
  - Implement `ProviderRegistry` and provider adapters in `@metaos/ai-gateway`.
  - Wire `ToolDispatcher.executeTool()` to live connector instances in `@metaos/agent-orchestrator`.
- **Verification**: Provider failover unit tests, multi-agent execution integration tests.

---

### Phase 4: P1 Persistent Analytics, Realtime Events & Load CI (Sprint 4)
- **Target Issues**: `ISSUE-ANAL-01`, `ISSUE-API-01`, `ISSUE-DB-01`, `ISSUE-MEM-01`, `ISSUE-SEC-01`, `ISSUE-PERF-01`
- **Objective**: Upgrade analytics aggregations to persistent database queries, enable Redis Pub/Sub SSE streaming, automate DDL migrations, and establish k6 load benchmark CI testing.
- **Key Deliverables**:
  - Query indexed PostgreSQL tables in `AnalyticsManager`.
  - Add Redis Pub/Sub event transport and `/api/events/stream` SSE route.
  - Automate database DDL migration runner script.
  - Integrate k6 multi-tenant load tests into CI pipeline.
- **Verification**: Sub-250ms analytics query benchmarks, k6 load suite passing under 100 VUs.
