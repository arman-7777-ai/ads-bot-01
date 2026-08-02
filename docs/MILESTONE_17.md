# METAOS Engineering Milestone Contract: Milestone 17

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Milestone ID**: `MILESTONE_17`  
**Milestone Title**: Cost Tracking, Token Metering & Telemetry Systems  
**Contract Status**: Baseline Approved Implementation Contract  
**Estimated Complexity**: 6 / 10  

---

## 1. Executive Summary
Milestone 17 delivers the Cost & Token Tracking System (`@metaos/telemetry/cost`) and OpenTelemetry tracing integration. It builds real-time token usage meters, cost attribution models per tenant/agent, daily budget cap alerts, and OpenTelemetry instrumentation.

---

## 2. Implementation Scope & Deliverables
- Token usage counter and cost attribution middleware.
- PostgreSQL `token_usage_logs` logger.
- OpenTelemetry collector integration tracking P95 latencies and TTFT metrics.

---

## 3. Required Architecture References
- [43_COST_AND_TOKEN_TRACKING.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/43_COST_AND_TOKEN_TRACKING.md)
- [44_AUDIT_LOGGING_AND_TELEMETRY.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/44_AUDIT_LOGGING_AND_TELEMETRY.md)

---

## 4. Acceptance Criteria & Definition of Done
1. Every sub-agent LLM completion logs exact input/output tokens and estimated USD cost.
2. Tenant quota hard-cap blocks sub-agent prompts when daily budget allocation is exhausted.

---

## 5. References to Related Documents
- [MILESTONE_16.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/MILESTONE_16.md)
- [43_COST_AND_TOKEN_TRACKING.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/43_COST_AND_TOKEN_TRACKING.md)
