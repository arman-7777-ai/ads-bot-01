# METAOS Production Audit — Agent System & Orchestrator

**Document ID**: `docs/production-readiness/05_AGENT_SYSTEM_AUDIT.md`  
**Target Package**: `@metaos/agent-orchestrator` (`packages/agent-orchestrator`)  
**Status**: Audit Complete — Remediation Required  

---

## 1. Source Code Inspection Findings

Inspection of [packages/agent-orchestrator/src/agent-registry.ts](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/packages/agent-orchestrator/src/agent-registry.ts) and `supervisor.ts` reveals:

### Fully Working:
- `ISpecialistAgent` interface and `AgentRegistry` role mapping (`MEDIA_BUYER`, `CREATIVE_AUDITOR`, `ANALYST`, `COMPLIANCE`).
- Multi-agent DAG planner graph in `planner-graph.ts`.

### Broken / Mocked / Hardcoded Logic:
- **Hardcoded Specialist Agent Tool Outputs**: Lines 31-33, 50-52, 69-71, and 88-90 in `agent-registry.ts` return hardcoded mock tool execution results:
  ```typescript
  // MediaBuyerAgent hardcoded output:
  toolInvocations: [
    { toolName: 'get_ad_account_insights', params: { tenantId: context.tenantId }, output: { spend: 1250, roas: 3.2 } }
  ]
  ```
- **Unwired Tool Dispatcher**: `ToolDispatcher` has stubs for tool execution but is not actively invoking live connector instances (`MetaConnector`, `ShopifyConnector`).

---

## 2. Production Backlog Items

### ISSUE-AGENT-01: Wire Live Tool Dispatcher to Specialist Agents
- **Priority**: P0
- **Severity**: High
- **Root Cause**: Specialist agents return static mock JSON payloads instead of executing live connector tools.
- **Files Affected**: [packages/agent-orchestrator/src/agent-registry.ts](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/packages/agent-orchestrator/src/agent-registry.ts), `tool-dispatcher.ts`
- **Dependencies**: `@metaos/connector-meta`, `@metaos/connector-shopify`, `@metaos/tool-platform`
- **Risk**: Agent reasoning operates over fake ad spend and ROAS data.
- **Estimated Complexity**: High (3 Days)
- **Implementation Strategy**: Wire `ToolDispatcher.executeTool()` to call real connector instances and pass live data back to agent reasoning loops.
- **Acceptance Criteria**: Specialist agents return live ad account metrics and store telemetry.
- **Testing Strategy**: End-to-end multi-agent execution test asserting live tool outputs.
