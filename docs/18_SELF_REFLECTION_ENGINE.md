# METAOS Master System Architecture Specification: Self-Reflection & Critique Engine

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-18-REFLECTION-ENGINE`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Pre-Execution Verification & Self-Critique Architecture Standard  

---

## 1. Executive Summary
The Self-Reflection & Critique Engine (`@metaos/agent-orchestrator/reflector`) is the pre-flight verification subsystem in METAOS. Operating independently of primary generator sub-agents, the Critic Agent acts as an internal quality filter. It inspects proposed external actions (such as ad set budget scaling, campaign pausing, or creative variant creation) against business logic constraints, safety thresholds, historical failure logs, and inventory levels before any mutation payload is executed or presented to the user.

---

## 2. Pre-Flight Reflection & Critique Loop

```mermaid
sequenceDiagram
    autonumber
    participant SubAgent as Specialist Sub-Agent (e.g. Media Buyer)
    participant Reflector as Self-Reflection Critic Agent
    participant Inventory as Shopify Inventory Cache
    participant Safety as AI Safety Guardrail Layer
    participant Exec as Action Execution Engine

    SubAgent->>Reflector: Submit Proposed Action (e.g. "Increase Budget on AdSet #991 by 40%")
    Reflector->>Inventory: Query Available Stock for Promoted Product SKU
    Inventory-->>Reflector: Stock Low (Only 12 Units Remaining!)
    Reflector->>Reflector: Evaluate Constraint (Budget Scale + Low Inventory = High Risk)
    Reflector-->>SubAgent: Reject & Issue Critique: "Cannot increase ad budget by 40% because SKU stock is below 15 units."
    SubAgent->>SubAgent: Re-plan Recommendation (Scale down to 10% or recommend restock)
    SubAgent->>Reflector: Resubmit Revised Proposal (Increase Budget by 10%)
    Reflector->>Safety: Validate Safety Limits (Approved)
    Safety-->>Exec: Dispatch Approved Mutation Request
```

---

## 3. Core Reflection Checklists & Guardrail Criteria

Every proposal inspected by the Self-Reflection Engine passes through a 5-point verification checklist:

1. **Inventory Guardrail**: Does the promoted product have sufficient inventory to sustain increased ad traffic?
2. **Budget Guardrail**: Does the proposed daily budget increase exceed 25% or $250 without explicit human-in-the-loop confirmation?
3. **Attribution Guardrail**: Is the calculated ROAS based on minimum statistically significant conversion volume (min 50 conversions/week)?
4. **Historical Failure Check**: Has a similar ad set configuration failed or been rejected by Meta Policy within the past 30 days?
5. **PII & Copy Safety**: Does the generated ad copy contain restricted claims, financial guarantees, or PII leaks?

---

## 4. References to Related Documents
- [14_AGENT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/14_AGENT_SYSTEM.md)
- [15_SUPERVISOR_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/15_SUPERVISOR_SYSTEM.md)
- [19_AI_SAFETY_AND_GUARDRAILS.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/19_AI_SAFETY_AND_GUARDRAILS.md)
