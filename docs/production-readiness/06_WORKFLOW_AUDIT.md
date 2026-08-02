# METAOS Production Audit — Workflow & Queue Engine

**Document ID**: `docs/production-readiness/06_WORKFLOW_AUDIT.md`  
**Target Package**: `@metaos/workflow-engine`, `@metaos/webhook-engine`  
**Status**: Audit Complete — Remediation Required  

---

## 1. Source Code Inspection Findings

Inspection of [packages/webhook-engine/src/queue-topology.ts](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/packages/webhook-engine/src/queue-topology.ts) and `packages/workflow-engine/src/workflow-manager.ts` reveals:

### Fully Working:
- `WorkflowStateMachine` transition rules and state checks (`PENDING`, `RUNNING`, `COMPLETED`, `FAILED`, `CANCELLED`).
- `WorkflowCheckpointStore` state checkpoint persistence.

### Broken / Mocked / Architectural Gaps:
- **In-Memory JavaScript Array Queues**: `QueueManager` in `packages/webhook-engine/src/queue-topology.ts` uses JavaScript in-memory arrays (`queueWebhooks: IEventEnvelope[]`, `queueDeltaSync: IEventEnvelope[]`, `deadLetterQueue: IDeadLetterMessage[]`) instead of distributed Redis-backed BullMQ queues.
- **Single-Thread Bottleneck**: If Node.js process restarts, all in-flight enqueued webhook jobs and background sync tasks in memory are permanently lost.

---

## 2. Production Backlog Items

### ISSUE-WORK-01: Replace In-Memory Array Queues with Production Redis BullMQ Queues
- **Priority**: P0
- **Severity**: Critical
- **Root Cause**: `QueueManager` relies on transient in-memory arrays instead of a distributed ioredis / BullMQ queue connection.
- **Files Affected**: [packages/webhook-engine/src/queue-topology.ts](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/packages/webhook-engine/src/queue-topology.ts), `packages/workflow-engine/src/workflow-manager.ts`
- **Dependencies**: `bullmq`, `ioredis`, `@metaos/database`
- **Risk**: Process restarts cause catastrophic job loss and missed webhook events.
- **Estimated Complexity**: High (3 Days)
- **Implementation Strategy**: Instantiate real BullMQ `Queue` and `Worker` instances connected to Redis cluster.
- **Acceptance Criteria**: Webhooks enqueue to BullMQ Redis stream; persistent dead-letter queue (DLQ) in PostgreSQL/Redis.
- **Testing Strategy**: Multi-process worker test simulating server crash and job recovery from Redis queue.
