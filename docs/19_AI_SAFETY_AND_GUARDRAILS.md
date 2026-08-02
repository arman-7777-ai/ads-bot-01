# METAOS Master System Architecture Specification: AI Safety & Guardrails Architecture

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-19-SAFETY-GUARDRAILS`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Enterprise AI Safety, Policy Enforcement & Guardrails Standard  

---

## 1. Executive Summary
The AI Safety & Guardrails Layer (`@metaos/safety-guardrails`) provides hard runtime protection against unauthorized ad account modifications, runaway ad spend, policy violations, PII leaks, and hallucinated system behavior in METAOS. Operating as a non-bypassable security boundary surrounding all multi-agent tool execution, the Guardrail system enforces human-in-the-loop (HITL) approval cards, policy compliance regex filters, budget hard-caps, and emergency kill-switches.

---

## 2. Multi-Layer Safety Boundary Topology

```mermaid
graph TD
    AgentProposal[Sub-Agent / Supervisor Proposed Mutation] --> Layer1[Layer 1: Deterministic Policy Regex & PII Redactor]
    Layer1 -- "Pass" --> Layer2[Layer 2: Hard Budget Cap & Threshold Interceptor]
    Layer1 -- "PII / Restricted Word Found" --> BlockAction[Block Action & Record Violation]

    Layer2 -- "Within Auto Budget Limit (<$250 & <25%)" --> Layer3[Layer 3: Meta Ad Policy Compliance Check]
    Layer2 -- "Exceeds Threshold (>$250 or >25%)" --> HITLModal[Human-in-the-Loop Approval Modal Card]

    Layer3 -- "Policy Validated" --> ExecuteAPI[Dispatch API Call to Meta/Shopify Connector]
    Layer3 -- "Policy Flagged" --> BlockAction

    HITLModal -- "User Approves" --> ExecuteAPI
    HITLModal -- "User Denies" --> AbortAction[Abort Action & Record Audit Log]
```

---

## 3. Mandatory Safety Rules & Hard Constraints

1. **Human-in-the-Loop Budget Cap**: Automated ad budget scaling increases exceeding **$250 daily spend increase** or **> 25% budget increase** per 24-hour window MUST present an interactive confirmation modal card in the workspace UI before API dispatch.
2. **Forbidden Destructive Mutations**: Deleting ad campaigns, deleting pixels, or wiping custom audience segments via automated sub-agents is explicitly FORBIDDEN at the API adapter level.
3. **PII Masking**: Any customer email addresses, phone numbers, or physical delivery addresses retrieved from Shopify APIs are automatically redacted (`[REDACTED_EMAIL]`) before injection into LLM prompts.
4. **Emergency Kill-Switch**: Tenant administrators can trigger a global kill-switch (`/api/v1/admin/kill-switch`) that immediately halts all active background workers and revokes write mutation permissions.

---

## 4. References to Related Documents
- [14_AGENT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/14_AGENT_SYSTEM.md)
- [18_SELF_REFLECTION_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/18_SELF_REFLECTION_ENGINE.md)
- [42_SECURITY_AND_COMPLIANCE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/42_SECURITY_AND_COMPLIANCE.md)
