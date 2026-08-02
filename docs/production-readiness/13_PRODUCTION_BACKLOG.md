# METAOS Production Stabilization — Master Backlog

**Document ID**: `docs/production-readiness/13_PRODUCTION_BACKLOG.md`  
**Classification**: Master Remediation Backlog  
**Status**: Official Production Control File  

---

## 1. Master Issue Inventory

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   MASTER PRODUCTION BACKLOG                                      │
├───────────────┬──────────┬──────────┬─────────────────────────────────────┬──────────────────────┤
│ Issue ID      │ Priority │ Severity │ Summary Description                 │ Target Package       │
├───────────────┼──────────┼──────────┼─────────────────────────────────────┼──────────────────────┤
│ ISSUE-SHOP-01 │ P0       │ Critical │ Remove Hardcoded Mock Store Fallback│ connector-shopify    │
│ ISSUE-META-01 │ P0       │ Critical │ Remove Zeroed Metric API Fallback   │ connector-meta       │
│ ISSUE-WORK-01 │ P0       │ Critical │ Implement Production BullMQ Redis Q │ webhook-engine       │
│ ISSUE-AGENT-01│ P0       │ High     │ Wire Live Tools to Specialist Agents│ agent-orchestrator   │
│ ISSUE-PROV-01 │ P0       │ High     │ Build Vendor-Agnostic Provider Mesh │ ai-gateway           │
│ ISSUE-UI-01   │ P0       │ Critical │ Remove Hardcoded Tokens from UI State│ apps/web            │
│ ISSUE-SHOP-02 │ P0       │ High     │ Wire Live Product & Order Delta Sync│ connector-shopify    │
│ ISSUE-META-02 │ P0       │ High     │ Add Meta Ad Creative Publish & Scale│ connector-meta       │
│ ISSUE-ANAL-01 │ P1       │ High     │ Persistent Database Analytics Store │ analytics-engine     │
│ ISSUE-API-01  │ P1       │ High     │ Redis Pub/Sub Stream & SSE Endpoint │ event-platform       │
│ ISSUE-DB-01   │ P1       │ Medium   │ Production Automated DDL Migration  │ database             │
│ ISSUE-MEM-01  │ P1       │ Medium   │ Auto Vector Embedding Generator     │ memory-engine        │
│ ISSUE-SEC-01  │ P1       │ High     │ Automated DEK Encryption Key Rotate │ security-audit       │
│ ISSUE-PERF-01 │ P1       │ Medium   │ Automated k6 Benchmark CI Pipeline  │ testing-suite        │
└───────────────┴──────────┴──────────┴─────────────────────────────────────┴──────────────────────┘
```

---

## 2. Detailed Backlog Issue Cards

### Issue Card: ISSUE-SHOP-01
- **Priority**: P0
- **Severity**: Critical
- **Root Cause**: `fetchLiveTelemetry()` returns hardcoded $28,450.00 revenue when API calls fail or order count is zero.
- **Files Affected**: `packages/connector-shopify/src/shopify-connector.ts`
- **Dependencies**: `@metaos/core`
- **Risk**: Renders fake financial data to enterprise merchants when offline.
- **Estimated Complexity**: Low (1 Day)
- **Implementation Strategy**: Remove hardcoded object return; return actual zeroed metric object or throw typed `ConnectorRateLimitError` / `AuthenticationError`.
- **Acceptance Criteria**: Zero mock store titles ('Enterprise Growth Pass') in codebase.
- **Testing Strategy**: Unit tests asserting clean error propagation and empty state handling.

---

### Issue Card: ISSUE-META-01
- **Priority**: P0
- **Severity**: Critical
- **Root Cause**: `fetchLiveTelemetry()` catches API errors and returns `{ spend: 0, roas: 0 }` instead of throwing typed `ConnectorRateLimitError` or triggering backoff retry.
- **Files Affected**: `packages/connector-meta/src/meta-connector.ts`, `graph-api-client.ts`
- **Dependencies**: `@metaos/connector-registry`
- **Risk**: Financial dashboards show 0 spend when token expires instead of alerting user.
- **Estimated Complexity**: Medium (2 Days)
- **Implementation Strategy**: Wrap Graph API calls with `@metaos/connector-registry` token bucket rate limiter, exponential backoff with jitter, and typed exception propagation.
- **Acceptance Criteria**: Graph API 429 / 5xx errors trigger automatic retry; expired tokens throw `AuthenticationError`.
- **Testing Strategy**: Integration test with Nock HTTP mocking for 429 rate-limit and 500 server error retries.

---

### Issue Card: ISSUE-WORK-01
- **Priority**: P0
- **Severity**: Critical
- **Root Cause**: `QueueManager` relies on transient in-memory arrays (`IEventEnvelope[]`) instead of a distributed ioredis / BullMQ queue connection.
- **Files Affected**: `packages/webhook-engine/src/queue-topology.ts`, `packages/workflow-engine/src/workflow-manager.ts`
- **Dependencies**: `bullmq`, `ioredis`, `@metaos/database`
- **Risk**: Process restarts cause catastrophic job loss and missed webhook events.
- **Estimated Complexity**: High (3 Days)
- **Implementation Strategy**: Instantiate real BullMQ `Queue` and `Worker` instances connected to Redis cluster.
- **Acceptance Criteria**: Webhooks enqueue to BullMQ Redis stream; persistent dead-letter queue (DLQ) in PostgreSQL/Redis.
- **Testing Strategy**: Multi-process worker test simulating server crash and job recovery from Redis queue.

---

### Issue Card: ISSUE-AGENT-01
- **Priority**: P0
- **Severity**: High
- **Root Cause**: Specialist agents return static mock JSON payloads instead of executing live connector tools.
- **Files Affected**: `packages/agent-orchestrator/src/agent-registry.ts`, `tool-dispatcher.ts`
- **Dependencies**: `@metaos/connector-meta`, `@metaos/connector-shopify`, `@metaos/tool-platform`
- **Risk**: Agent reasoning operates over fake ad spend and ROAS data.
- **Estimated Complexity**: High (3 Days)
- **Implementation Strategy**: Wire `ToolDispatcher.executeTool()` to call real connector instances and pass live data back to agent reasoning loops.
- **Acceptance Criteria**: Specialist agents return live ad account metrics and store telemetry.
- **Testing Strategy**: End-to-end multi-agent execution test asserting live tool outputs.

---

### Issue Card: ISSUE-PROV-01
- **Priority**: P0
- **Severity**: High
- **Root Cause**: Codebase calls OpenAI SDK directly, creating vendor lock-in and vulnerability during provider outages.
- **Files Affected**: `packages/ai-gateway/src/index.ts`, `packages/agent-orchestrator/src/llm-provider.ts`
- **Dependencies**: `@metaos/core`
- **Risk**: Total system blackout if OpenAI API experiences downtime.
- **Estimated Complexity**: High (4 Days)
- **Implementation Strategy**: Instantiate `ProviderRegistry` and implement provider adapters for OpenAI, Anthropic, Gemini, ElevenLabs, Whisper, and FFmpeg with automatic fallback routing.
- **Acceptance Criteria**: Dynamic provider failover verified; zero hardcoded vendor calls in specialist agents.
- **Testing Strategy**: Mock unit test suite simulating provider outages and verifying fallback selection.

---

### Issue Card: ISSUE-UI-01
- **Priority**: P0
- **Severity**: Critical
- **Root Cause**: Workspace state initializes with hardcoded Shopify store domain and token string.
- **Files Affected**: `apps/web/app/workspace/page.tsx`
- **Dependencies**: `@metaos/auth`, `@metaos/database`
- **Risk**: Exposes mock credential strings in client UI bundle; overwrites user store preferences.
- **Estimated Complexity**: Medium (2 Days)
- **Implementation Strategy**: Fetch integration status dynamically from `/api/integrations` backed by PostgreSQL KMS encrypted vault.
- **Acceptance Criteria**: Zero hardcoded token or domain strings in UI component state.
- **Testing Strategy**: React component render test asserting empty integration state prior to user authorization.
