# Creative OS — System Architecture & Topology

**Document ID**: `docs/creative-os/01_SYSTEM_ARCHITECTURE.md`  
**Classification**: System Architecture Specification  
**Status**: Approved Official Blueprint  

---

## 1. Monorepo Package Topology & Integration

Creative OS is integrated into the METAOS pnpm/TurboRepo monorepo workspace as `@metaos/creative-engine` (`packages/creative-engine`):

```
apps/
└── web/                             # Next.js App Router Shell (Dual Operating Modes)
packages/
├── core/                            # Platform Category, Error Hierarchy, Base Types
├── database/                        # PostgreSQL DDL, 12 CID Tables, RLS Policies, HNSW Indexes
├── auth/                            # Clerk Authentication, CID Permissions, RBAC Matrix
├── memory-engine/                   # 7 CID Memory Domains & Vector Recall
├── event-platform/                  # NATS / Redis Event Stream, 12 CID Domain Events
├── ai-gateway/                      # Pluggable Provider Adapter Mesh (LLM, Vision, Video, OCR)
├── creative-engine/                 # Autonomous Creative Department Engine
│   ├── src/
│   │   ├── types/                  # Intent, DNA, Asset Graph, Inspection, Knowledge schemas
│   │   ├── services/               # Research, Director, Asset Graph, Quality, Publishing
│   │   ├── agents/                 # Specialist Agents (Research, Director, QC, Mutator)
│   │   ├── graph/                  # Stateful DAG Engine & Incremental Diff Evaluator
│   │   ├── providers/              # Vendor-Agnostic Adapter Implementations
│   │   └── queues/                 # BullMQ Background Processing Workers
├── workflow-engine/                 # BullMQ Queue Infrastructure & Workflow Checkpoints
├── storage/                         # Tenant Asset Storage Manager
└── testing-suite/                   # Unit, Integration & Multimodal E2E Benchmark Suite
```

---

## 2. Distributed Runtime System Architecture

```mermaid
graph TD
    subgraph Client Layer (apps/web)
        User[User Browser] --> ModeSwitch[OperatingModeProvider Switcher]
        ModeSwitch --> MetaUI[METAOS Mode View]
        ModeSwitch --> CreativeUI[Creative OS Studio View]
    end

    subgraph Edge API & Gateway Layer
        CreativeUI --> APIGateway[Edge API Gateway / Next.js API Routes]
        APIGateway --> AuthGuard[Clerk RBAC Authorization Guard]
    end

    subgraph Autonomous Creative Engine (@metaos/creative-engine)
        AuthGuard --> Supervisor[Creative Director Supervisor Agent]
        Supervisor --> ResearchService[Enterprise Research Engine]
        Supervisor --> DNAService[Creative DNA Engine]
        Supervisor --> StoryboardService[Storyboard & Blueprint Engine]
        StoryboardService --> PreAuditor[Pre-Render Inspection Gate]
        PreAuditor -- Approved --> AssetGraph[Stateful Asset Graph DAG Engine]
    end

    subgraph Pluggable Provider Mesh (@metaos/ai-gateway)
        ResearchService --> ProviderMesh[Provider Adapter Mesh]
        AssetGraph --> ProviderMesh
        ProviderMesh --> LLMAdapter[LLM Adapter: OpenAI / Anthropic / Gemini]
        ProviderMesh --> VisionAdapter[Vision Adapter: GPT-4o / Gemini 1.5 Pro]
        ProviderMesh --> VideoGenAdapter[Video Gen Adapter: Runway / Pika / Luma]
        ProviderMesh --> SpeechAdapter[Speech Adapter: ElevenLabs / OpenAI Audio]
        ProviderMesh --> RenderAdapter[Editing Adapter: FFmpeg Headless / Remotion]
    end

    subgraph Messaging, Queues & Persistence
        AssetGraph --> QueuePool[BullMQ Dedicated Queue Workers]
        QueuePool --> RenderWorkers[Async Video Render Pool]
        RenderWorkers --> PostQC[Post-Render Inspection QC Engine]
        PostQC -- Approved --> MetaConnector[Meta Ads Connector]
        
        RenderWorkers --> StorageManager[S3 / GCS Storage Bucket]
        PostQC --> Database[(PostgreSQL + pgvector)]
        PostQC --> MemoryEngine[Memory Engine Domain Stores]
        PostQC --> EventBus[Domain Event Bus]
    end
```

---

## 3. Asynchronous Decoupled Execution Model

In accordance with METAOS engineering standards, heavy processing is never executed synchronously inside HTTP request loops:

1. **Synchronous REST / WSS Tier**: API routes accept creative briefs, validate payloads against Zod schemas, issue `execution_id` tokens, and return `< 50ms` HTTP responses.
2. **Background BullMQ Queues**: Heavy workloads route to dedicated background queues:
   - `cid-research`: Scraping, trend extraction, multimodal parsing.
   - `cid-blueprint`: Creative Intent formulation, DNA matching, storyboard generation.
   - `cid-rendering`: Asset Graph evaluation, video clip stitching, audio mixing, subtitle burn-in.
   - `cid-inspection`: Computer vision audio/visual QC auditing.
   - `cid-publishing`: Meta Ads payload assembly and campaign pushing.
3. **Event-Driven Telemetry & Updates**: Background workers publish status updates to `DomainEventBus`, pushing live progress to the user's workspace via WebSockets / SSE.
