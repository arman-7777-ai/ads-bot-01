# METAOS Master System Architecture Specification: Enterprise Workflow Engine & Templates

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-31-WORKFLOW-ENGINE`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Automation Engine, State Machine & Workflow Specification Standard  

---

## 1. Executive Summary
The Workflow Engine (`@metaos/workflow-engine`) is the deterministic state-machine and automation platform of METAOS. Operating on top of XState state machines, Redis/BullMQ distributed job queues, and Event Bus triggers, the Workflow Engine executes complex multi-step marketing operations. It handles manual workflows, scheduled cron routines, event-driven webhooks, parallel branch execution, automated retries, rollback mechanisms, and human-in-the-loop (HITL) approval checkpoints.

---

## 2. Workflow Execution Topology

```mermaid
graph TD
    subgraph Trigger & Event Sources
        ManualTrigger[User Prompt / Slash Command /button]
        CronTrigger[Scheduled Cron Event]
        EventTrigger[Webhook / Event Bus Message]
    end

    subgraph State Machine Core [XState Engine]
        WorkflowRunner[Workflow Execution Runner]
        StatePersistence[PostgreSQL Workflow State Log]
    end

    subgraph Execution Nodes
        Node1[Node 1: Extract Store Product SKU]
        Node2[Node 2: Generate Ad Copy & Creatives]
        Node3[Node 3: HITL Safety Checkpoint]
        Node4[Node 4: Push to Meta Ads API]
    end

    ManualTrigger --> WorkflowRunner
    CronTrigger --> WorkflowRunner
    EventTrigger --> WorkflowRunner

    WorkflowRunner --> Node1
    Node1 --> Node2
    Node2 --> Node3
    Node3 -- "User Approves" --> Node4
    Node3 -- "User Rejects" --> Rollback[Node Rollback & Execution Log]
    WorkflowRunner <--> StatePersistence
```

---

## 3. Workflow Definition & State Machine Contract

Every workflow template is defined declaratively using JSON State Machine specifications:

```typescript
// Shared Workflow Contract (packages/workflow-engine)
export interface IWorkflowDefinition {
  workflowId: string;
  version: string;
  name: string;
  triggerType: "MANUAL" | "SCHEDULED" | "EVENT_DRIVEN";
  triggerCondition?: string; // Event topic or Cron pattern
  initialState: string;
  states: Record<string, {
    type: "ACTION" | "PARALLEL" | "HITL_APPROVAL" | "FINAL";
    targetAgent?: string;
    actionKey?: string;
    nextState?: string;
    rollbackState?: string;
    timeoutSeconds?: number;
  }>;
}
```

---

## 4. Built-in Enterprise Workflow Templates

1. **Automated Ad Fatigue Scaling**: Monitors daily CTR. If CTR drops > 15% over 7 days, pauses fatigued ad set and launches a new creative variant.
2. **Low-Stock Ad Budget Protection**: Monitors Shopify inventory. If SKU stock drops below 10 units, reduces Meta Ad campaign budget by 50%.
3. **Winner Scaling Pipeline**: Identifies ad sets with ROAS > 3.0x for 3 consecutive days and recommends a 20% budget increase via HITL approval card.

---

## 5. References to Related Documents
- [14_AGENT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/14_AGENT_SYSTEM.md)
- [19_AI_SAFETY_AND_GUARDRAILS.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/19_AI_SAFETY_AND_GUARDRAILS.md)
- [32_CAMPAIGN_PIPELINE_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/32_CAMPAIGN_PIPELINE_ENGINE.md)
