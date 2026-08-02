# METAOS Engineering Implementation Protocol & Developer Workflow

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document Status**: Baseline Approved Operational Control File  
**Classification**: Mandatory Coding Session Protocol & Developer Execution Standard  

---

## 1. Executive Summary & General Principles

The Implementation Protocol establishes the mandatory execution workflow governing every development session, developer contribution, and AI coding agent invocation within METAOS. Its purpose is to guarantee that software implementation remains strictly aligned with the approved master architecture specifications (`docs/00` to `docs/49`) and milestone contracts (`MILESTONE_01` to `MILESTONE_20`).

### 1.1 Non-Negotiable Core Principles
1. **Architecture is Single Source of Truth**: The 50 master specifications under `docs/` govern all implementation decisions. Undocumented architectural deviations or ad-hoc design decisions are strictly prohibited.
2. **Milestones are Implementation Contracts**: Code must be written strictly within the scope of the active milestone contract (`MILESTONE_XX.md`). Bypassing milestone prerequisites is forbidden.
3. **Strict Zero-Placeholder & Zero-TODO Policy**: No stubbed functions, dummy mock returns, or `// TODO` comments in production code. Every error handling path must be fully typed and implemented.
4. **Multi-Tenancy Security Default**: All database operations MUST include `tenant_id` Row-Level Security (RLS) enforcement.

---

## 2. Standard Implementation Session Workflow (13 Steps)

Every coding session (whether conducted by a human engineer or an AI coding agent) MUST execute the following 13-step workflow sequentially:

```mermaid
graph TD
    Step1[1. Read Active Milestone Contract] --> Step2[2. Review Milestone Dependencies]
    Step2 --> Step3[3. Read Related Architecture Specs docs/]
    Step3 --> Step4[4. Formulate Session Implementation Plan]
    Step4 --> Step5[5. Execute Code Implementation]
    Step5 --> Step6[6. Execute Static Analysis & Type Checks]
    Step6 --> Step7[7. Run Unit & Integration Test Suites]
    Step7 --> Step8[8. Perform Self-Review & Security Check]
    Step8 --> Step9[9. Update Architectural Documentation if needed]
    Step9 --> Step10[10. Update PROJECT_STATE.md Tracker]
    Step10 --> Step11[11. Update CHANGELOG.md]
    Step11 --> Step12[12. Verify Universal Definition of Done]
    Step12 --> Step13[13. Final Commit Readiness Report]
```

1. **Read Milestone**: Load active contract `docs/MILESTONE_XX.md`.
2. **Review Dependencies**: Verify all prerequisite milestones are marked completed in `PROJECT_STATE.md`.
3. **Review Architecture**: Read corresponding technical specifications under `docs/` (e.g. `docs/08_CONNECTOR_ENGINE.md`).
4. **Plan Implementation**: Formulate a session plan detailing targeted files and exports.
5. **Implement Code**: Write clean, production-grade TypeScript/React code matching specifications.
6. **Run Validation**: Run `pnpm build` and `pnpm lint` (0 errors, 0 warnings).
7. **Run Tests**: Execute `pnpm test` (unit and integration tests passing with > 85% line coverage).
8. **Self-Review**: Verify zero hardcoded secrets, zero PII leaks, and mandatory RLS tenant scoping.
9. **Update Documentation**: Sync doc references if new types or exports were introduced.
10. **Update PROJECT_STATE**: Record progress in `PROJECT_STATE.md`.
11. **Update CHANGELOG**: Log changes under current release version in `CHANGELOG.md`.
12. **Verify Definition of Done**: Confirm code satisfies `DEFINITION_OF_DONE.md`.
13. **Commit Readiness**: Generate session completion summary report.

---

## 3. File Modification & Architectural Governance Rules

### 3.1 File Classification & Rules
- **Application & Package Code (`apps/web/`, `packages/*`)**: Modifiable strictly within active milestone scope.
- **Master Architecture Docs (`docs/00` to `docs/49`)**: READ-ONLY during standard coding sessions. If an architectural contradiction is discovered, execution MUST HALT, an Architectural Decision Record (`ADR`) must be drafted in `DECISIONS.md`, and approval must be obtained before doc modification.
- **Operational Registries (`PROJECT_STATE.md`, `CHANGELOG.md`, `PROMPT_REGISTRY.md`)**: Must be updated at the conclusion of every session modifying system status or prompts.

### 3.2 Breaking Changes Protocol
If a proposed code change breaks existing API endpoints or database schemas:
1. **HALT**: Stop code modification immediately.
2. **ADR Draft**: Create an ADR entry in `DECISIONS.md` documenting root cause, proposed migration, and backwards compatibility plan.
3. **Review & Approval**: Obtain explicit review before committing breaking changes.

---

## 4. Mandatory Quality Gates

Before any branch or commit is finalized, the session must pass 8 Quality Gates:

1. **Type Safety Gate**: `pnpm tsc --noEmit` returns 0 errors with strict type mode enabled.
2. **Linting Gate**: `pnpm lint` returns 0 errors and 0 warnings.
3. **Unit Test Gate**: `pnpm test:unit` passes with > 85% line coverage.
4. **Integration Gate**: `pnpm test:integration` passes against test database verifying RLS multi-tenancy isolation.
5. **Security Gate**: Zero secrets in source files; AES-256-GCM envelope encryption verified for tokens; PII redactor verified.
6. **AI Safety Gate**: HITL approval modal triggered for ad spend mutations > $250 or > 25%.
7. **Telemetry Gate**: OpenTelemetry `trace_id` propagated through all new route handlers and worker queues.
8. **Documentation Gate**: `PROJECT_STATE.md` and `CHANGELOG.md` updated.

---

## 5. Mandatory AI Coding Agent Behavioral Rules

When an AI coding agent (e.g. Antigravity) is invoked to implement code within METAOS, it MUST strictly abide by the following behavioral rules:

1. **Never Invent Architecture**: Implement code matching `docs/` specifications exactly. Never introduce unapproved third-party libraries, patterns, or frameworks.
2. **Never Skip Tests**: Writing production code without accompanying unit/integration tests is classified as an immediate execution failure.
3. **Never Bypass Milestone Prerequisites**: Refuse execution if prerequisite milestones in `PROJECT_STATE.md` are unfulfilled.
4. **Model Agnosticism Enforcement**: All LLM interactions MUST use `ILLMProviderAdapter`. Never hardcode raw `new OpenAI()` calls inside business logic.
5. **Transparent Self-Reporting**: If an implementation session is interrupted or incomplete, the AI agent MUST explicitly report unfinished tasks, modified files, and remaining work.

---

## 6. Mandatory Session Completion Verification Checklist

Every coding session MUST conclude by producing the following verification summary:

```markdown
### Implementation Session Completion Summary
- **Active Milestone**: [MILESTONE_XX]
- **Session Objective**: [Brief description of implemented feature]
- **Modified Files**:
  - `packages/core/src/types.ts`
  - `packages/auth/src/tenant-context.ts`
- **Tests Executed & Status**:
  - Unit Tests: PASSED (88.4% Line Coverage)
  - Integration Tests: PASSED (RLS Isolation Verified)
- **Quality Gates Status**: ALL PASSED (0 Errors, 0 Warnings)
- **Documentation Updated**: PROJECT_STATE.md, CHANGELOG.md
- **Definition of Done**: VERIFIED & SATISFIED
```

---

## 7. References to Related Documents
- [IMPLEMENTATION_PLAN.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/IMPLEMENTATION_PLAN.md)
- [PROJECT_RULES.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/PROJECT_RULES.md)
- [PROJECT_STATE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/PROJECT_STATE.md)
- [DEFINITION_OF_DONE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/DEFINITION_OF_DONE.md)
- [EXECUTION_AUDIT_REPORT.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/EXECUTION_AUDIT_REPORT.md)
