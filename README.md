# METAOS — Autonomous AI Creative & Marketing Operating System

[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14.2-black.svg)](https://nextjs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.16-indigo.svg)](https://www.prisma.io/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

METAOS is the flagship autonomous AI Operating System for direct-to-consumer (D2C) brands, direct response agencies, and media buyers. It automates product intelligence extraction, media probing (`ffprobe`), timeline blueprint assembly, AI video editing, native FFmpeg video rendering (`libx264`/`AAC`), Meta ad creative deployment, winner detection, budget scaling (+25%), and vector memory evolution (`MemoryManager`).

---

## 🏛 Architecture Overview

```
                                  ┌───────────────────────────┐
                                  │   BusinessOrchestrator    │
                                  └─────────────┬─────────────┘
                                                │
      ┌──────────────────┬──────────────┬───────┴──────┬──────────────────┐
      ▼                  ▼              ▼              ▼                  ▼
┌─────────────┐   ┌─────────────┐ ┌───────────┐ ┌─────────────┐   ┌───────────────┐
│ Workflow    │   │ Agent       │ │ Tool      │ │ Business    │   │ Checkpoint    │
│ Registry    │   │ Registry    │ │ Registry  │ │ Event Bus   │   │ Recovery      │
└─────────────┘   └─────────────┘ └───────────┘ └─────────────┘   └───────────────┘
```

---

## ✨ Features

- **Business Orchestrator OS**: Dynamic workflow registry (`GenerateCampaignWorkflow`, `ImproveCampaignWorkflow`, `AnalyzeStoreWorkflow`, etc.), agent registry, tool registry, pub-sub event bus, and checkpoint recovery manager.
- **Native Media Intelligence**: Probes media stream parameters via `ffprobe` CLI (FPS, resolution, duration, codec, bitrate, aspect ratio).
- **Native FFmpeg Render Engine**: Spawns `child_process.spawn('ffmpeg')` for native H.264/AAC video encoding, letterboxing, padding, subtitle burn-in, and multi-variant rendering.
- **Autonomous Publishing**: Meta Marketing API connector dispatches ad sets and ad creatives directly to Facebook Graph API v20.0 with exponential retry backoff.
- **Self-Improving Learning Loop**: Evaluates campaign performance metrics, detects winning variants with 96% confidence, scales daily budgets (+25%), and updates vector memory across `BRAND`, `PRODUCT`, `KNOWLEDGE`, and `EXECUTION` domains.
- **Tenant Isolation**: Strict row-level security and tenant-scoped storage paths (`tenants/{tenantId}/...`).

---

## 🛠 Tech Stack

- **Monorepo Manager**: npm Workspaces
- **Frontend App**: Next.js 14 (App Router), React 18, TailwindCSS, Lucide React, Framer Motion
- **Core Runtime & Engines**: Node.js, TypeScript 5.5, FFmpeg / FFprobe CLI, Native Child Process Execution
- **Persistence**: Prisma ORM, PostgreSQL, Redis, `dbV2Store`
- **AI Gateway & Providers**: OpenAI GPT-4o, Anthropic Claude 3.5 Sonnet, Google Gemini 1.5 Pro, Local Ollama
- **Integrations**: Meta Marketing API Graph v20.0, Shopify Admin GraphQL API

---

## 📂 Workspace Package Structure

```
ads-bot-01/
├── apps/
│   └── web/                               # Next.js 14 Frontend & API Gateway
├── packages/
│   ├── core/                              # Core types, errors, tenant context
│   ├── auth/                              # Session management & tenant auth
│   ├── database/                          # Prisma schema & PostgreSQL client
│   ├── creative-runtime/                  # Research, Video Intel, Timeline, Editing, Render, Publishing, Business OS
│   ├── memory-engine/                     # Vector & long-term memory engine
│   ├── storage/                           # StorageManager & signed URL provider
│   ├── connector-meta/                    # Meta Graph API Connector
│   ├── connector-shopify/                 # Shopify Admin GraphQL Connector
│   ├── ai-gateway/                        # OpenAI, Anthropic, Gemini, Ollama adapter mesh
│   ├── workflow-engine/                   # Workflow state machine
│   ├── context-engine/                    # Prompt & context assembly
│   ├── ui-widgets/                        # Shared React UI components
│   └── testing-suite/                     # 11 integration test suites
```

---

## 🚀 Quick Start & Installation

### Prerequisites

- **Node.js**: `v20.x` or higher
- **npm**: `v10.x` or higher
- **FFmpeg & FFprobe**: Installed and available on system `PATH` (optional — native fallback binary stream generator operates if FFmpeg CLI is absent).

### Setup Steps

```bash
# 1. Clone the repository
git clone https://github.com/your-org/metaos.git
cd metaos

# 2. Install dependencies across monorepo workspaces
npm install

# 3. Configure environment variables
cp .env.example .env

# 4. Build packages
npm --prefix packages/creative-runtime run build

# 5. Run type check
npx tsc --noEmit

# 6. Run full integration test suite
npm test

# 7. Start Next.js development server
npm --prefix apps/web run dev
```

---

## 🔑 Environment Variables

Key environment variables configured in `.env`:

| Variable | Description | Default |
| :--- | :--- | :--- |
| `NODE_ENV` | Environment state (`development` / `production`) | `development` |
| `PORT` | Web application server port | `3000` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://...` |
| `OPENAI_API_KEY` | OpenAI API Key for real LLM reasoning | Optional |
| `META_SYSTEM_USER_TOKEN` | Meta Marketing Graph API System User Token | Optional |
| `SHOPIFY_ACCESS_TOKEN` | Shopify Admin GraphQL API Access Token | Optional |

---

## 🧪 Testing

Run all 11 integration test suites:

```bash
npm test
```

Test suites cover:
- `phase1-mutations.test.ts`
- `phase2-data-flows.test.ts`
- `phase3-vault-ping.test.ts`
- `execution-engine.test.ts`
- `creative-research-engine.test.ts`
- `video-intelligence-engine.test.ts`
- `timeline-intelligence-engine.test.ts`
- `editing-engine.test.ts`
- `render-engine.test.ts`
- `publishing-engine.test.ts`
- `business-orchestrator.test.ts`

---

## 📄 License & Contribution

- **License**: MIT License
- **Contribution Guide**: Please read `CONTRIBUTING.md` before submitting pull requests.
