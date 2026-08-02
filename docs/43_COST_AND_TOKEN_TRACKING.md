# METAOS Master System Architecture Specification: Cost & Token Tracking System

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-43-COST-TOKEN-TRACKING`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: AI Token Usage Metering & Cost Attribution Architecture Standard  

---

## 1. Executive Summary
The Cost & Token Tracking System (`@metaos/telemetry/cost`) provides real-time token usage metering, API cost attribution, prompt budget enforcement, and financial analytics across METAOS. It tracks token usage per agent, per workflow, per user, and per tenant organization, preventing cost overruns and generating granular financial telemetry.

---

## 2. Token Metering & Cost Attribution Topology

```mermaid
graph TD
    LLMCall[LLM API Call Dispatched - Provider Adapter] --> TokenCounter[Stage 1: Token Usage Calculator]
    TokenCounter --> CostCalculator[Stage 2: Provider Cost Calculator]

    CostCalculator --> DBLogger[Stage 3: Token Usage Log Record Insert]
    CostCalculator --> TenantQuotaCheck[Stage 4: Real-time Tenant Quota Evaluator]

    TenantQuotaCheck -- "Within Budget" --> ContinueExec[Proceed with Execution]
    TenantQuotaCheck -- "Budget Exceeded (> 90%)" --> AlertUI[Dispatch Workspace Budget Alert]
    TenantQuotaCheck -- "Budget Hard Cap Met (100%)" --> BlockPrompt[Block Prompts & Request Plan Upgrade]
```

---

## 3. Cost Attribution Data Model

Every LLM completion generates a structured usage record:

```typescript
// Shared Cost Tracking Schema (packages/core)
export interface ITokenUsageLog {
  id: string;
  tenantId: string;
  userId: string;
  conversationId: string;
  agentName: string;
  provider: "openai" | "anthropic" | "gemini";
  model: string; // e.g. "gpt-4o", "claude-3-5-sonnet"
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  timestamp: Date;
}
```

---

## 4. Operational Budget Caps & Alert Thresholds
1. **Daily Tenant Quota**: Tenants set daily token spend limits (e.g. $5.00/day).
2. **Alert Triggers**: Notifications fire at 75%, 90%, and 100% of budget allocation.
3. **Hard Cap Interceptor**: Reaching 100% quota locks sub-agent LLM invocations until the daily reset or manual budget expansion.

---

## 5. References to Related Documents
- [14_AGENT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/14_AGENT_SYSTEM.md)
- [44_AUDIT_LOGGING_AND_TELEMETRY.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/44_AUDIT_LOGGING_AND_TELEMETRY.md)
