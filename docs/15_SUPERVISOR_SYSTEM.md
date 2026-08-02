# METAOS Master System Architecture Specification: Supervisor Orchestrator System

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-15-SUPERVISOR-SYSTEM`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Central AI Orchestration, Planning & Reasoning Engine Standard  

---

## 1. Executive Summary
The Supervisor System (`@metaos/agent-orchestrator/supervisor`) serves as the central reasoning, planning, delegation, and arbitration engine of METAOS. Acting as the conductor of the multi-agent system, the Supervisor decomposes user requests into multi-step execution graphs, coordinates parallel and sequential sub-agent execution, synthesizes specialized sub-agent outputs, enforces global consensus rules, and manages the model-agnostic LLM provider abstraction layer.

---

## 2. Supervisor Architecture & Reasoning Engine

```mermaid
graph TD
    subgraph Gateway & Request Dispatcher
        UserRequest[User Workspace Prompt]
        IntentParser[Intent & Entity Classifier Engine]
    end

    subgraph Supervisor Orchestration Core
        Planner[Planner Module - Plan Graph Generation]
        Delegator[Task Delegation Manager]
        Arbitrator[Conflict & Consensus Arbitrator]
        Synthesizer[Output Synthesizer & SSE Streamer]
    end

    subgraph Specialist Sub-Agent Execution Pool
        MediaBuyer[Media Buyer Agent]
        Analyst[E-Commerce Analyst Agent]
        CreativeAuditor[Creative Auditor Agent]
        ComplianceAgent[Compliance Agent]
    end

    subgraph Validation & Safety Gates
        SelfReflection[Self-Reflection Critic]
        SafetyGuardrails[AI Safety Interceptor]
    end

    UserRequest --> IntentParser
    IntentParser --> Planner
    Planner --> Delegator
    Delegator --> MediaBuyer
    Delegator --> Analyst
    Delegator --> CreativeAuditor
    Delegator --> ComplianceAgent

    MediaBuyer --> Arbitrator
    Analyst --> Arbitrator
    CreativeAuditor --> Arbitrator
    ComplianceAgent --> Arbitrator

    Arbitrator --> SelfReflection
    SelfReflection --> SafetyGuardrails
    SafetyGuardrails --> Synthesizer
```

---

## 3. Plan Graph Generation & Execution Strategies

When an incoming prompt is classified, the Planner module constructs an acyclic execution graph (`PlannerExecutionGraph`):

```typescript
// Shared Execution Plan Contract (packages/agent-orchestrator)
export interface PlannerExecutionGraph {
  planId: string;
  userIntent: string;
  executionMode: "PARALLEL" | "SEQUENTIAL" | "HYBRID";
  subTasks: Array<{
    taskId: string;
    targetAgent: "MEDIA_BUYER" | "ANALYST" | "CREATIVE_AUDITOR" | "COMPLIANCE";
    dependsOnTaskIds: string[];
    requiredContextKeys: string[];
    allocatedTokenBudget: number;
  }>;
  consensusPolicy: "SUPERVISOR_DECIDES" | "STRICT_UNANIMITY" | "SAFETY_FIRST";
}
```

---

## 4. Sub-Agent Conflict Arbitration Strategies

When sub-agents produce divergent recommendations, the Supervisor applies predefined arbitration policies:

1. **Safety-First Strategy (Default)**: If any agent (e.g. Compliance or E-Com Analyst) flags a risk (e.g. low stock, policy violation), the risk flag overrides aggressive media buying scaling suggestions.
2. **Weighted Score Consensus**: Evaluates sub-agent confidence scores ($C_i \in [0.0, 1.0]$). Recommendations with confidence scores below 0.75 are discarded.
3. **Human Escrow Fallback**: If consensus cannot be resolved algorithmically, the Supervisor generates a dual-option comparison card for explicit user selection in the workspace UI.

---

## 5. References to Related Documents
- [14_AGENT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/14_AGENT_SYSTEM.md)
- [18_SELF_REFLECTION_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/18_SELF_REFLECTION_ENGINE.md)
- [19_AI_SAFETY_AND_GUARDRAILS.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/19_AI_SAFETY_AND_GUARDRAILS.md)
