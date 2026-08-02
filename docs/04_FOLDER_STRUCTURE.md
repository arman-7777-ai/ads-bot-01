# METAOS Master System Architecture Specification: Monorepo & Folder Structure

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-04-FOLDERS`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Codebase Folder & Workspace Layout Standard  

---

## 1. Executive Summary
This document specifies the exact directory topology, workspace structure, package boundaries, and file organization rules for the METAOS enterprise monorepo. Designed to scale seamlessly past 100,000+ lines of TypeScript code, the folder structure enforces separation of concerns between web application interfaces (`apps/web`), domain logic packages (`packages/*`), operational scripts, and documentation assets.

---

## 2. Monorepo Directory Topology

```
ads-bot-01/
├── IMPLEMENTATION_PLAN.md
├── ROADMAP.md
├── PROJECT_RULES.md
├── PROJECT_STATE.md
├── PROMPT_REGISTRY.md
├── MODULE_REGISTRY.md
├── SERVICE_REGISTRY.md
├── CHANGELOG.md
├── DECISIONS.md
├── KNOWN_LIMITATIONS.md
├── DEPENDENCIES.md
├── TECH_DEBT.md
├── PRODUCTION_READINESS.md
├── turbo.json
├── pnpm-workspace.yaml
├── package.json
├── tsconfig.json
├── docs/
│   ├── 00_PROJECT_VISION.md
│   ├── 01_PRODUCT_REQUIREMENTS.md
│   ├── ... (02 through 49 master specifications)
│   ├── MILESTONE_01.md
│   └── ... (MILESTONE_01 through MILESTONE_20 specifications)
├── apps/
│   ├── web/                              # Next.js App Router Web Workspace App
│   │   ├── app/                          # App Router Route Handlers & Pages
│   │   │   ├── (auth)/                   # Authentication Routes (Login, Signup, Org Switch)
│   │   │   ├── (dashboard)/              # Core Application Layout & Views
│   │   │   │   ├── workspace/            # Interactive AI Workspace & Chat Canvas
│   │   │   │   ├── analytics/            # Media Buying & E-Com Analytics Dashboards
│   │   │   │   ├── campaigns/            # Campaign Management & Pipeline Execution
│   │   │   │   ├── products/             # Shopify Product Catalog & LTV Views
│   │   │   │   ├── settings/             # Store & Meta Ad Account Connections
│   │   │   ├── api/                      # Edge Route Handlers & Webhook Receivers
│   │   │   │   ├── v1/                   # REST API Endpoints
│   │   │   │   └── webhooks/             # Shopify & Meta Webhook Receivers
│   │   │   ├── layout.tsx                # Root App Layout
│   │   │   └── page.tsx                  # Landing / Workspace Redirect Page
│   │   ├── components/                   # Web-Specific React Components
│   │   │   ├── chat/                     # Streaming Chat & Mention Components
│   │   │   ├── widgets/                  # Dynamic Generative Data Widgets
│   │   │   ├── command/                  # Command Palette (Cmd+K) Components
│   │   │   └── ui/                       # Base Primitive UI Components
│   │   ├── hooks/                        # Custom React Hooks
│   │   ├── lib/                          # Web Client Utilities & Providers
│   │   └── public/                       # Static Assets & Icons
├── packages/
│   ├── core/                             # Core Domain Types, Errors & Utilities
│   ├── database/                         # Schema Definitions, Migrations & RLS Policies
│   ├── auth/                             # Clerk Multi-Tenancy & RBAC Integration
│   ├── connector-shopify/                # Shopify GraphQL Client & OAuth Utilities
│   ├── connector-meta/                   # Meta Graph API & Marketing SDK Client
│   ├── connector-registry/               # Universal Connector Interface & Vault
│   ├── agent-orchestrator/               # Multi-Agent Framework & Supervisor Engine
│   ├── memory-engine/                    # Buffer, Episodic & Summary Memory Engine
│   ├── rag-engine/                       # Hybrid Vector Search & Chunking Pipeline
│   ├── context-engine/                   # Context Assembly & Token Budgeting Engine
│   ├── mention-engine/                   # Mention Parser & Entity Tag Resolvers
│   ├── safety-guardrails/                # AI Safety Interceptors & Reflection Rules
│   ├── evaluation-engine/                # LLM Benchmarks & Scoring System
│   ├── workflow-engine/                  # Automation Engine & State Machines
│   ├── ui-design-system/                 # Tailwind Tokens, System Colors & Primitives
│   └── dynamic-widgets/                  # Shared Dynamic Widget Schemas & Cards
```

---

## 3. Package Responsibilities & Boundaries

### 3.1 `apps/web` (Workspace Web Application)
- **Scope**: Next.js App Router application implementing client interface, streaming SSE receivers, workspace views, command palette, and API route entry points.
- **Rules**: Must NOT contain direct database connection instances or third-party secret vault logic. Dependencies route through `@metaos/*` packages.

### 3.2 `packages/database` (Data Storage & Migrations)
- **Scope**: Centralized database definitions (Prisma/Drizzle), `pgvector` indexing rules, seed scripts, and Row-Level Security (RLS) migration SQL.
- **Rules**: Exports typed query interfaces and RLS context builders. Direct un-scoped query execution is explicitly prohibited.

### 3.3 `packages/agent-orchestrator` (AI Engine Core)
- **Scope**: Multi-agent routing logic, Supervisor state machines, OpenAI tool calling definitions, sub-agent prompts, and SSE stream formatting.
- **Rules**: All agent outputs MUST validate against typed Zod schemas exported from `@metaos/core`.

---

## 4. File Naming & Conventions

1. **File Names**: Lowercase kebab-case for all source files (e.g. `supervisor-orchestrator.ts`, `campaign-context-builder.ts`).
2. **React Components**: PascalCase for React component files (e.g. `StreamingChatCanvas.tsx`, `AdFatigueCard.tsx`).
3. **Type Definitions**: Co-located in `types.ts` or exported cleanly from `@metaos/core`.

---

## 5. References to Related Documents
- [02_SYSTEM_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/02_SYSTEM_ARCHITECTURE.md)
- [03_TECH_STACK.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/03_TECH_STACK.md)
- [MODULE_REGISTRY.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/MODULE_REGISTRY.md)
