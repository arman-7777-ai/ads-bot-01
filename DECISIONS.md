# METAOS Architectural Decision Records (ADR)

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document Status**: Baseline Approved Operational Control File  
**Classification**: Architectural Rationale & Design Decision Log  

---

## 1. Executive Summary
This document records all significant architectural, technical, and design decisions made during the evolution of METAOS. Each Architectural Decision Record (ADR) outlines context, problem statement, evaluated options, chosen decision, trade-offs, and consequences.

---

## 2. ADR Index

| ADR ID | Title | Status | Date | Decision Lead |
| :--- | :--- | :---: | :---: | :--- |
| `ADR-001` | Decoupled Async Worker Architecture vs Edge Handler Execution | **APPROVED** | 2026-07-23 | Lead Architect |
| `ADR-002` | PostgreSQL + `pgvector` vs Dedicated Vector Databases (Pinecone/Weaviate) | **APPROVED** | 2026-07-23 | Database Architect |
| `ADR-003` | Multi-Agent Supervisor-Worker Architecture vs Monolithic Agent | **APPROVED** | 2026-07-23 | Chief AI Engineer |
| `ADR-004` | OpenAI API Structured Outputs vs Unstructured Markdown Parsing | **APPROVED** | 2026-07-23 | AI Engineer |
| `ADR-005` | Clerk Multi-Tenant Auth vs Custom JWT Session Engine | **APPROVED** | 2026-07-23 | Security Architect |
| `ADR-006` | Next.js App Router Monorepo vs Separated SPA/API Repositories | **APPROVED** | 2026-07-23 | Frontend Architect |

---

## 3. Architectural Decision Records (Detailed)

### ADR-001: Decoupled Async Worker Architecture vs Edge Handler Execution
- **Status**: APPROVED
- **Context**: METAOS processes long-running AI sub-agent loops, multimodal visual ad analysis, and Shopify delta syncs. Vercel serverless functions have a 15s - 60s execution timeout ceiling.
- **Decision**: Decouple API handlers from background processing. Next.js API routes validate requests and dispatch events to a BullMQ worker queue backed by Redis. Dedicated worker processes execute heavy ingestion and multi-agent workflows.
- **Consequences**:
  - *Positive*: Zero API timeout risk; seamless scaling of background processing pools independent of UI web servers.
  - *Negative*: Introduces Redis queue infra overhead and async status polling / WebSocket push complexity.

---

### ADR-002: PostgreSQL + `pgvector` vs Dedicated Vector Database (Pinecone/Weaviate)
- **Status**: APPROVED
- **Context**: METAOS requires high-performance vector similarity search for product descriptions, campaign historical metrics, and merchant playbook RAG embeddings.
- **Decision**: Adopt PostgreSQL with the `pgvector` extension utilizing HNSW indexing instead of third-party vector-only SaaS databases.
- **Consequences**:
  - *Positive*: Unified transactional integrity; ACID compliance across relational metadata (`tenant_id`, `product_id`) and vector embeddings in a single database query. Eliminates cross-database sync bugs.
  - *Negative*: Scaling PostgreSQL vector indexes to hundreds of millions of vectors requires memory-tuned DB instances.

---

### ADR-003: Multi-Agent Supervisor-Worker Architecture vs Monolithic Agent
- **Status**: APPROVED
- **Context**: Media buyers require complex operations spanning e-commerce analytics, ad fatigue auditing, budget allocations, and compliance checking. A single prompt agent frequently hallucinates or loses context.
- **Decision**: Implement a **Supervisor-Worker Agent Architecture** (`docs/15_SUPERVISOR_SYSTEM.md`). The Supervisor Agent parses intent and delegates sub-tasks to domain-specific agents (Media Buyer, E-Com Analyst, Creative Auditor) operating in parallel or sequence.
- **Consequences**:
  - *Positive*: Higher task precision, domain-isolated prompts, modular testing of individual sub-agents.
  - *Negative*: Increased token consumption across multi-agent handoffs.

---

### ADR-004: OpenAI API Structured Outputs vs Unstructured Markdown Parsing
- **Status**: APPROVED
- **Context**: Inter-agent tool calls and UI dynamic widget payloads require strict data types. Regex parsing of markdown LLM outputs causes unpredictable runtime errors.
- **Decision**: Mandatory enforcement of OpenAI API `response_format: { type: "json_schema" }` backed by typed Zod/Pydantic schemas for all programmatic sub-agent outputs.
- **Consequences**:
  - *Positive*: 100% type-safe JSON outputs; complete elimination of JSON syntax parsing errors.
  - *Negative*: Slightly higher latency during LLM schema validation sampling.

---

### ADR-005: Clerk Multi-Tenant Auth vs Custom JWT Session Engine
- **Status**: APPROVED
- **Context**: Enterprise SaaS requirements demand organization tenant isolation, multi-factor authentication (MFA), role-based access control (RBAC), and SAML SSO support.
- **Decision**: Integrate Clerk Auth (`@clerk/nextjs`) natively with custom PostgreSQL Row-Level Security (RLS) policies driven by Clerk Organization IDs.
- **Consequences**:
  - *Positive*: Rapid enterprise security readiness; built-in organization switching and session security.
  - *Negative*: External SaaS auth provider dependency.

---

### ADR-006: Next.js App Router Monorepo vs Separated SPA/API Repositories
- **Status**: APPROVED
- **Context**: Building an enterprise application exceeding 100,000+ lines of code requires tight type sharing across UI components, DB schemas, and backend route handlers.
- **Decision**: Adopt TurboRepo monorepo architecture uniting Next.js App Router (`apps/web`) with domain packages (`packages/*`).
- **Consequences**:
  - *Positive*: End-to-end TypeScript safety; shared utilities and design system tokens; atomic commits.
  - *Negative*: Monorepo build caching configuration complexity.

---

## 4. References to Related Documents
- [IMPLEMENTATION_PLAN.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/IMPLEMENTATION_PLAN.md)
- [PROJECT_RULES.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/PROJECT_RULES.md)
- [CHANGELOG.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/CHANGELOG.md)
