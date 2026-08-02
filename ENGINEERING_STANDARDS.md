# METAOS System Engineering & Architectural Standards

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document Status**: Baseline Approved Operational Control File  
**Classification**: System Engineering & Coding Standard  

---

## 1. Executive Summary
This document defines the core engineering standards governing architecture, package design, database queries, API protocols, logging formats, error propagation, and version control across METAOS.

---

## 2. Mandatory Engineering Rules

1. **Decoupled Architecture**: Web routes MUST NOT execute heavy processing synchronously. All AI loops, vector embeddings, and webhooks route to BullMQ background workers.
2. **Explicit Type Contracts**: All domain objects must be defined as Zod schemas and exported as TypeScript interfaces from `@metaos/core`.
3. **Structured Log Telemetry**: All application logging MUST use `pino` structured JSON format containing `tenant_id`, `trace_id`, and `module`.

---

## 3. References to Related Documents
- [PROJECT_RULES.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/PROJECT_RULES.md)
- [CODE_STYLE_GUIDE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/CODE_STYLE_GUIDE.md)
