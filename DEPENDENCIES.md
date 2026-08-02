# METAOS Master Dependency Matrix

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document Status**: Baseline Approved Operational Control File  
**Classification**: Package & External System Dependency Governance  

---

## 1. Executive Summary
This document defines the complete dependency inventory for METAOS, including npm packages, external SaaS APIs, vector database extensions, and deployment infrastructure. It enforces version pinning, security vulnerability scanning, and license compliance rules across the platform monorepo.

---

## 2. External SaaS & Infrastructure Dependencies

| Dependency Name | Type | Target Version | Provider / Engine | Primary Use Case | SLA / Risk Level |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **OpenAI API** | Intelligence SaaS | `gpt-4o`, `o1`, `o3-mini` | OpenAI | Primary multi-agent LLM reasoning & embeddings | High / Fallback to Anthropic |
| **Meta Graph API** | Marketing API | `v20.0` | Meta Platforms | Ads Management, Insights, Creative upload | High / Rate limit queues |
| **Shopify GraphQL API**| E-Com API | `2024-07` | Shopify Inc | Products, Orders, Customer LTV, Inventory | High / Bulk JSONL sync |
| **Clerk Auth** | Identity SaaS | `@clerk/nextjs` | Clerk Inc | Multi-tenant auth, Organization isolation, RBAC| High / Local JWT cache |
| **PostgreSQL** | Primary Database | `v16.0` | AWS RDS / Neon | Relational schema, Row-Level Security | Critical / High Availability Multi-AZ |
| **pgvector** | Vector Extension | `v0.7.0` | Open Source | Vector embeddings storage & HNSW similarity | Critical / Index tuning |
| **Redis** | In-Memory Cache | `v7.2` | Upstash / Redis Labs | BullMQ queues, sliding window rate limits | Critical / Clustering |
| **Vercel Enterprise**| Hosting Platform | Node 20.x | Vercel Inc | Next.js Edge Gateway & App Router deployment | High / 99.99% Edge |

---

## 3. Core Monorepo Node.js Package Dependencies

### 3.1 Framework & Runtime
- `next`: `^14.2.5` — Next.js React Framework for App Router.
- `react`: `^18.3.1` — React Library.
- `typescript`: `^5.5.4` — Static Type System.

### 3.2 Database & Data Access
- `@prisma/client` / `drizzle-orm`: `^5.17.0` — Type-safe Database Query Builder.
- `pg`: `^8.12.0` — PostgreSQL Client.
- `ioredis`: `^5.4.1` — Redis Client.

### 3.3 AI & Multi-Agent Subsystems
- `openai`: `^4.53.0` — Official OpenAI Node.js SDK.
- `langchain` / `@langchain/core`: `^0.2.16` — Chain & Vector Store Utility Functions.
- `zod`: `^3.23.8` — Type-safe Schema Validation.
- `gpt-tokenizer`: `^2.1.2` — Tokenizer for Context Budget Allocation.

### 3.4 Ingestion & Background Workers
- `bullmq`: `^5.8.4` — High-performance Redis-backed Job & Queue Manager.
- `axios` / `node-fetch`: `^1.7.2` — HTTP Client with Retry Handlers.

### 3.5 UI & Design System
- `tailwindcss`: `^3.4.6` — Utility-First CSS Framework.
- `framer-motion`: `^11.3.8` — Micro-animations and Smooth Page Transitions.
- `lucide-react`: `^0.414.0` — Modern Icon Suite.
- `@tanstack/react-table`: `^8.19.3` — High-Performance Data Tables for Analytics.

---

## 4. Dependency Security & Versioning Rules
1. **Strict Version Lock**: All package versions in `package.json` must be exact versions (no `^` or `~` wildcards in lockfiles for production builds).
2. **Automated Audit**: Automated `pnpm audit` scans run on every pull request. Vulnerabilities classified as `High` or `Critical` block deployment pipelines.
3. **Open Source License Compliance**: Permitted licenses are MIT, Apache-2.0, and BSD-3-Clause. GPL, AGPL, or restrictive copyleft licenses are strictly prohibited.

---

## 5. References to Related Documents
- [MODULE_REGISTRY.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/MODULE_REGISTRY.md)
- [TECH_DEBT.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/TECH_DEBT.md)
