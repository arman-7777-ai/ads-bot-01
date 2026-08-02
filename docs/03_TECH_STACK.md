# METAOS Master System Architecture Specification: Technology Stack

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-03-STACK`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Enterprise Technology Stack & Tooling Standard  

---

## 1. Executive Summary
This document provides the definitive technology stack specification for METAOS. It codifies the languages, frameworks, database systems, vector search extensions, caching layers, background workers, AI models, design systems, and deployment infrastructure powering the platform. Every technology component has been selected to ensure high throughput, strict type safety, long-term maintainability, and horizontal scalability for a 100,000+ line codebase.

---

## 2. Core Technology Stack Matrix

| Architectural Layer | Selected Technology | Target Version | Justification & Rationale |
| :--- | :--- | :--- | :--- |
| **Monorepo Manager** | TurboRepo + `pnpm` | `v2.0` / `v9.0` | Ultra-fast caching, strict workspace dependency resolution. |
| **Programming Language** | TypeScript | `v5.5.4` | Strict end-to-end type safety across UI, DB, and AI layers. |
| **Web Framework** | Next.js App Router | `v14.2.5` | Hybrid Server Components, Edge Middleware, streaming SSE. |
| **Styling & Design** | Tailwind CSS + Framer Motion | `v3.4` / `v11.0` | Utility-first responsive design system with micro-animations. |
| **Database Engine** | PostgreSQL | `v16.0` | ACID compliance, JSONB support, enterprise RLS multi-tenancy. |
| **Vector Engine** | `pgvector` Extension | `v0.7.0` | Integrated relational + vector HNSW similarity search. |
| **Cache & Queue Engine**| Redis Cluster | `v7.2` | High-speed key-value cache, sliding rate limits, BullMQ queues. |
| **Queue Manager** | BullMQ | `v5.8.4` | Enterprise job processing, retries, and dead-letter queues. |
| **AI LLM Models** | OpenAI API (`gpt-4o`, `o1`, `o3-mini`)| Latest | Industry-leading multi-agent reasoning & JSON Schema outputs. |
| **Authentication** | Clerk Auth (`@clerk/nextjs`) | Latest | Multi-tenant organization isolation, RBAC, SAML SSO. |
| **Deployment Platform**| Vercel Enterprise | Node 20.x | Edge network distribution, instant rollbacks, 99.99% uptime. |

---

## 3. Detailed Technology Layer Specifications

```mermaid
graph TD
    subgraph Frontend Stack
        NextJS[Next.js 14 App Router]
        Tailwind[Tailwind CSS]
        Framer[Framer Motion]
        Lucide[Lucide Icons]
    end

    subgraph Backend & Worker Stack
        NodeRuntime[Node.js 20 LTS Runtime]
        Prisma[Prisma / Drizzle ORM]
        BullMQ[BullMQ Job Queue]
        Zod[Zod Validation]
    end

    subgraph Intelligence & Search Stack
        OpenAI[OpenAI SDK]
        PgVector[pgvector Extension]
        Tokenizer[gpt-tokenizer]
    end

    subgraph Infrastructure Stack
        Vercel[Vercel Enterprise]
        RDS[AWS RDS PostgreSQL Multi-AZ]
        Upstash[Redis Cluster]
    end

    NextJS --> NodeRuntime
    NodeRuntime --> Prisma
    Prisma --> RDS
    BullMQ --> Upstash
    OpenAI --> PgVector
```

---

## 4. Evaluation & Trade-off Rationale

### 4.1 Monorepo Tooling: TurboRepo + `pnpm` vs Lerna/Nx
- **Selected**: TurboRepo with `pnpm` workspaces.
- **Rationale**: Superior build caching efficiency, instantaneous local execution, and lightweight configuration compared to Nx.

### 4.2 Database Layer: PostgreSQL + `pgvector` vs Dedicated Vector SaaS (Pinecone)
- **Selected**: PostgreSQL with `pgvector` HNSW indexes.
- **Rationale**: Eliminates cross-database synchronization bugs. Enables atomic relational joins (`tenant_id`, `product_sku`, `created_at`) directly alongside vector similarity filters in a single query.

### 4.3 AI Structured Output: OpenAI `json_schema` vs Regex Parsing
- **Selected**: OpenAI API native `response_format: { type: "json_schema" }`.
- **Rationale**: Guarantees 100% deterministic JSON structure matching TypeScript Zod definitions, eliminating runtime JSON parsing errors.

---

## 5. System Dependency & Version Pinning Policy
1. **Strict Version Locks**: All `package.json` files must enforce pinned versions without wildcards (`^` or `~`).
2. **Automated Vulnerability Checks**: Every PR runs `pnpm audit` and Snyk security scans. High/Critical vulnerabilities block CI pipelines.

---

## 6. References to Related Documents
- [02_SYSTEM_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/02_SYSTEM_ARCHITECTURE.md)
- [04_FOLDER_STRUCTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/04_FOLDER_STRUCTURE.md)
- [DEPENDENCIES.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/DEPENDENCIES.md)
