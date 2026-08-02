# METAOS Project Rules & Engineering Constraints

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document Status**: Baseline Approved Operational Control File  
**Classification**: Engineering Governance & Code Quality Standard  

---

## 1. Executive Mandate
This document defines the strict, non-negotiable rules governing code generation, documentation standards, architectural boundaries, security policies, and workflow procedures for METAOS. Every engineer, subagent, and automated process contributing to this repository MUST strictly adhere to these rules.

---

## 2. Global Engineering Directives

### 2.1 Documentation-First Rule
1. No application code, UI component, backend endpoint, or database migration script shall be written until all 50 technical specifications and 20 milestone contracts under `docs/` are completely generated and approved.
2. Code generated during implementation MUST match the architectural specifications documented in `docs/` with zero deviation.

### 2.2 Strict Zero Placeholder & Zero Todo Policy
1. No mock data, hardcoded placeholder strings, stubbed methods, or `// TODO` comments are permitted in production documentation or production code.
2. Every error path must be fully implemented with typed exception handlers, structured logs, and fallback strategies.

### 2.3 Strict Multi-Tenancy & Data Isolation
1. Every database table MUST include a indexed `tenant_id` column.
2. Row-Level Security (RLS) policies MUST be enforced on all PostgreSQL tables.
3. Cross-tenant data leakage is classified as a Critical Severity 0 vulnerability.

---

## 3. Architecture & Subsystem Rules

### 3.1 AI Safety & Execution Guardrails
1. **Human-In-The-Loop Approval**: Automated mutations to external ad platforms (Meta Ads budget increases, campaign pauses, ad set creation) exceeding pre-configured thresholds ($250 spend or 25% budget increase) MUST require explicit user confirmation via an interactive UI approval card.
2. **Deterministic Output Enforcement**: All OpenAI LLM calls returning structural data MUST use OpenAI's `response_format: { type: "json_schema" }` with Pydantic / Zod schema validation.
3. **Token & Cost Budgeting**: Every sub-agent execution loop must enforce a hard token budget cap. Loops exceeding token allocation must gracefully terminate with an event alert.

### 3.2 Connector & Webhook Ingestion Rules
1. **Idempotency Guarantee**: Webhook consumers processing Shopify or Meta events MUST check event IDs against a Redis deduplication filter before execution.
2. **Rate Limit Resilience**: All external API clients (Shopify GraphQL, Meta Graph API) MUST route calls through token-bucket rate limiters featuring exponential backoff and jitter.

### 3.3 State Management & UI Rules
1. Component logic must cleanly separate Presentation UI from Business / AI State Hooks.
2. Transient user states (e.g. active mention query, audio input buffer) must remain in local component state; global state stores are reserved for persistent tenant and workspace context.

---

## 4. Code Quality & Security Standards

### 4.1 TypeScript & Type Safety
- `strict: true` must be enabled in `tsconfig.json`.
- `any` types are explicitly forbidden. All unknown data shapes must be parsed with `zod` schemas.

### 4.2 Credential & Secret Management
- Zero hardcoded secrets, tokens, or API keys in source code or documentation.
- All secrets must be loaded via environment variables validated at application startup using `znv` / `zod`.
- OAuth refresh tokens must be envelope-encrypted at rest using AES-256-GCM.

---

## 5. Architectural Conflict Resolution Protocol

If an architectural conflict, missing API contract, or structural edge case is identified during development:

1. **HALT**: Stop code or document generation immediately.
2. **DOCUMENT**: Record the exact conflict in `DECISIONS.md` under "Pending Review".
3. **PROPOSE**: Formulate a minimum of two technical options with tradeoffs.
4. **WAIT**: Await explicit review and approval before resuming work.

---

## 6. References to Related Documents
- [IMPLEMENTATION_PLAN.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/IMPLEMENTATION_PLAN.md)
- [DECISIONS.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/DECISIONS.md)
- [TECH_DEBT.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/TECH_DEBT.md)
- [PRODUCTION_READINESS.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/PRODUCTION_READINESS.md)
