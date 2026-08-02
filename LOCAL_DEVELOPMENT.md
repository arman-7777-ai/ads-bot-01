# METAOS Enterprise AI Operating System — Local Development Guide

This guide details the day-to-day workflow, command line scripts, and debugging techniques for software engineers working on **METAOS**.

---

## 1. Primary Terminal Commands

All primary workflows are executed from the monorepo root:

| Action | Command | Description |
| :--- | :--- | :--- |
| **Start Dev Server** | `npm run dev` | Starts Next.js development server with hot-reloading on `http://localhost:3000`. |
| **Type Checking** | `npm run type-check` | Runs `tsc --noEmit` across all 42 packages to verify TypeScript types. |
| **Linting** | `npm run lint` | Runs Next.js & ESLint checks on web app and monorepo packages. |
| **Production Build** | `npm run build` | Compiles production assets for all monorepo packages and `apps/web`. |
| **Run E2E Suite** | `npx tsx --test packages/testing-suite/src/__tests__/vertical-delivery.test.ts` | Runs vertical delivery end-to-end integration test suite. |

---

## 2. Monorepo Architecture Overview

METAOS follows a modular monorepo structure managed by Turborepo:

```
metaos-monorepo/
├── apps/
│   └── web/                         # Next.js 14 App Router frontend application & API routes
└── packages/
    ├── core/                        # Shared domain interfaces, base entities, error types
    ├── auth/                        # Better Auth identity service, session management, RBAC
    ├── database/                    # Schema definition, in-memory store (dbV2Store), repositories
    ├── tenant-platform/             # Tenant isolation, tier management, org hierarchy
    ├── workspace-platform/          # Multi-workspace lifecycle & workspace settings
    ├── project-platform/            # Project context boundaries & system prompt scoping
    ├── conversation-platform/       # ConversationManager facade, chat persistence, title generator
    ├── context-engine/              # Context Engine pipeline (Messages + Memory + RAG + Prompts)
    ├── ai-gateway/                  # AIGatewayRouter, OpenAI & MockProvider execution
    ├── memory-engine/               # Short-term conversation memory retrieval
    ├── rag-engine/                  # Knowledge base vector index retrieval
    ├── storage/                     # Object storage manager & asset attachments
    ├── notification-platform/       # In-app notifications & unread counters
    ├── event-platform/              # Domain event bus & event dispatches
    ├── testing-suite/               # E2E vertical delivery test suites & integration tests
    └── deployment/                  # Health check probes, backup scheduler, APM exporters
```

---

## 3. Local Data Persistence & In-Memory Inspection

During local development (`npm run dev`), METAOS uses an in-memory schema store (`dbV2Store` in `@metaos/database`).

- **User Accounts**: Automatically populated upon signing up on `/signup`.
- **Sessions**: Session tokens are stored in `dbV2Store.sessions` and issued as `metaos_session` HTTP-only cookies.
- **Chats & Messages**: Stored in `dbV2Store.chats` and `dbV2Store.messages`.
- **Data Reset**: Restarting `npm run dev` clears the in-memory cache and starts with a clean slate.

---

## 4. Debugging & Testing API Endpoints

You can inspect and test API routes using standard HTTP requests:

### Check User Session (`/api/auth/me`)
```bash
curl -i http://localhost:3000/api/auth/me -H "Cookie: metaos_session=<TOKEN>"
```

### List User Conversations (`/api/conversations`)
```bash
curl -i http://localhost:3000/api/conversations -H "Cookie: metaos_session=<TOKEN>"
```

### Dispatch AI Prompt (`/api/conversations`)
```bash
curl -i -X POST http://localhost:3000/api/conversations \
  -H "Content-Type: application/json" \
  -H "Cookie: metaos_session=<TOKEN>" \
  -d '{"userPrompt": "Analyze Meta Ads CPA performance", "projectId": "proj_default", "workspaceId": "ws_default"}'
```
