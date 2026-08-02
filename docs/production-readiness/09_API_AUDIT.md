# METAOS Production Audit — API Gateway & Realtime Events

**Document ID**: `docs/production-readiness/09_API_AUDIT.md`  
**Target Package**: `apps/web/app/api`, `@metaos/event-platform`  
**Status**: Audit Complete — Remediation Required  

---

## 1. Source Code Inspection Findings

Inspection of `apps/web/app/api` and `@metaos/event-platform` reveals:

### Fully Working:
- Next.js App Router API route handlers (`/api/auth`, `/api/conversations`, `/api/webhooks`).
- Clerk middleware header verification (`X-Tenant-ID`, `Authorization`).
- `DomainEventBus` static pub/sub bus in `packages/event-platform/src/event-bus.ts`.

### Broken / Mocked / Architectural Gaps:
- **In-Memory Event Bus**: `DomainEventBus` operates strictly in-memory within a single Node.js process. Events emitted on background worker nodes do not broadcast to API gateway server nodes.
- **Missing WebSocket / SSE Streaming**: Lacks server-sent event (SSE) endpoints for streaming realtime agent reasoning progress and workflow execution status.

---

## 2. Production Backlog Items

### ISSUE-API-01: Implement Redis Pub/Sub Event Transport & SSE Streaming API
- **Priority**: P1
- **Severity**: High
- **Root Cause**: `DomainEventBus` is process-local; web client lacks real-time streaming endpoint for background job events.
- **Files Affected**: [packages/event-platform/src/event-bus.ts](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/packages/event-platform/src/event-bus.ts), `apps/web/app/api/events/stream/route.ts`
- **Dependencies**: `ioredis`, `@metaos/event-platform`
- **Risk**: User UI requires manual polling to detect background task completion.
- **Estimated Complexity**: High (3 Days)
- **Implementation Strategy**: Upgrade `DomainEventBus` to publish to Redis Pub/Sub streams; add SSE API route `/api/events/stream`.
- **Acceptance Criteria**: Live background job events stream to client UI with < 100ms latency.
- **Testing Strategy**: End-to-end event stream integration test with SSE event listener assertions.
