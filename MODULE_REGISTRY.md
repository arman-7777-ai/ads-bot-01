# METAOS Centralized Module Registry

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document Status**: Baseline Approved Operational Control File  
**Classification**: Codebase Module & Package Architecture Inventory  

---

## 1. Executive Summary
The Module Registry defines the comprehensive structure of packages, libraries, core engines, and subsystem components comprising the METAOS platform monorepo. It establishes strict module boundaries, export contracts, internal dependencies, and owner assignments across the codebase.

---

## 2. Monorepo Package Topology

METAOS utilizes an enterprise TypeScript monorepo layout (TurboRepo / pnpm workspaces):

```
apps/
├── web/                           # Next.js App Router Core Workspace Application
├── docs-site/                     # Internal Developer Portal & Architecture Specs
packages/
├── core/                          # Core Domain Models, Constants & Utilities
├── database/                      # Prisma / Drizzle Schema, Migrations & RLS Policies
├── auth/                          # Multi-Tenant Auth, Clerk Integration & RBAC Policies
├── connector-shopify/             # Shopify GraphQL & REST Client Library
├── connector-meta/                # Meta Graph API & Marketing Client Library
├── connector-registry/            # Universal Connector Interface & OAuth Vaulting
├── agent-orchestrator/            # Multi-Agent Framework & Supervisor Engine
├── memory-engine/                 # Buffer, Episodic & Summary Memory Handlers
├── rag-engine/                    # Hybrid Vector Search & Chunking Pipeline
├── context-engine/                # Product & Campaign Context Assembly Algorithm
├── mention-engine/                # Text Parser & Entity Resolver (@product, #campaign)
├── safety-guardrails/             # AI Safety Interceptors & Human-in-the-Loop Modals
├── evaluation-engine/             # LLM Evaluation, Scoring & Benchmark Suites
├── workflow-engine/               # State Machine Engine & Automation Pipelines
├── ui-design-system/              # Tailwind CSS Token System & Base Components
├── dynamic-widgets/               # Generative Canvas & Dynamic Data Card Components
```

---

## 3. Module Inventory & Dependency Matrix

| Module Name | Package Path | Subsystem Owner | Primary External Dependencies | Internal Dependencies |
| :--- | :--- | :--- | :--- | :--- |
| `@metaos/core` | `packages/core` | Core Team | `zod`, `pino`, `lodash-es` | None |
| `@metaos/database` | `packages/database` | DB Architect | `@prisma/client`, `pgvector`, `ioredis` | `@metaos/core` |
| `@metaos/auth` | `packages/auth` | Security Architect | `@clerk/nextjs`, `jose` | `@metaos/core`, `@metaos/database` |
| `@metaos/connector-shopify` | `packages/connector-shopify` | Integrations Team | `@shopify/shopify-api`, `graphql-request` | `@metaos/core` |
| `@metaos/connector-meta` | `packages/connector-meta` | Integrations Team | `facebook-nodejs-business-sdk`, `axios` | `@metaos/core` |
| `@metaos/agent-orchestrator`| `packages/agent-orchestrator`| AI Architect | `openai`, `@langchain/core` | `@metaos/core`, `@metaos/memory-engine`, `@metaos/context-engine` |
| `@metaos/memory-engine` | `packages/memory-engine` | AI Architect | `ioredis`, `@langchain/community` | `@metaos/core`, `@metaos/database` |
| `@metaos/rag-engine` | `packages/rag-engine` | Search Architect | `langchain`, `pdf-parse` | `@metaos/core`, `@metaos/database` |
| `@metaos/context-engine` | `packages/context-engine` | AI Architect | `gpt-tokenizer` | `@metaos/core`, `@metaos/connector-shopify`, `@metaos/connector-meta` |
| `@metaos/mention-engine` | `packages/mention-engine` | Frontend Architect | `slugify` | `@metaos/core`, `@metaos/context-engine` |
| `@metaos/safety-guardrails` | `packages/safety-guardrails` | Security Architect | `zod` | `@metaos/core`, `@metaos/agent-orchestrator` |
| `@metaos/workflow-engine` | `packages/workflow-engine` | Systems Architect | `xstate`, `bullmq` | `@metaos/core`, `@metaos/database` |
| `@metaos/ui-design-system` | `packages/ui-design-system` | Frontend Architect | `tailwindcss`, `framer-motion`, `lucide-react` | `@metaos/core` |

---

## 4. Module Import & Encapsulation Rules

1. **Strict Dependency Graph Direction**: Outer application layers (`apps/web`) may depend on inner domain packages (`packages/*`). Inner domain packages (e.g. `@metaos/core`) MUST NOT depend on application wrappers.
2. **Export Encapsulation**: All packages must expose explicit public entry points via `package.json` `"exports"`. Internal helper files under `src/internal/` must not be imported directly by other packages.
3. **No Circular Dependencies**: Circular references between packages are enforced as build errors via `dpdm` / `madge` monorepo linting.

---

## 5. References to Related Documents
- [IMPLEMENTATION_PLAN.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/IMPLEMENTATION_PLAN.md)
- [SERVICE_REGISTRY.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/SERVICE_REGISTRY.md)
- [DEPENDENCIES.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/DEPENDENCIES.md)
