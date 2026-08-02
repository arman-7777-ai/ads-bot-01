# Creative OS — API Architecture & Transport Layer

**Document ID**: `docs/creative-os/10_API_ARCHITECTURE.md`  
**Classification**: API & Interface Specification  
**Status**: Approved Official Blueprint  

---

## 1. REST & Transport Protocols

Creative OS exposes Next.js App Router API routes under `apps/web/app/api/creative/*` adhering to METAOS HTTP conventions:
- **Format**: JSON over HTTPS / REST API / Server-Sent Events (SSE).
- **Latency Targets**: Sub-50ms for project/metadata CRUD operations; async background job dispatch for render workloads.
- **Mandatory Headers**:
  - `Authorization`: Bearer Clerk JWT
  - `X-Tenant-ID`: Mandatory multi-tenant context boundary header
  - `X-Correlation-ID`: OpenTelemetry trace propagation ID
  - `X-Operating-Mode`: Current operating environment (`CREATIVE_OS`)

---

## 2. API Endpoint Inventory

### 2.1 Project & Intent Endpoints
- **`POST /api/creative/projects`**: Instantiates a new creative project with assigned product ID and target variant count (default: 15).
- **`GET /api/creative/projects/:projectId`**: Fetches creative project details, active Asset Graph revision, and generated variants.
- **`POST /api/creative/intents`**: Triggers `CreativeDirectorAgent` to formulate an `ICreativeIntent` record.

### 2.2 Asset Graph & Conversational Edit Endpoints
- **`GET /api/creative/graphs/:graphId`**: Returns complete Asset Graph DAG structure and node state maps.
- **`POST /api/creative/graphs/:graphId/mutate`**: Accepts a natural language edit prompt (e.g. *"use faster cuts and upbeat lofi audio"*), invokes `AssetGraphMutatorAgent`, updates dirty nodes, and triggers differential rendering.

### 2.3 Quality & Render Endpoints
- **`POST /api/creative/render`**: Enqueues an asset graph render job onto `cid-rendering` BullMQ queue.
- **`GET /api/creative/qc/:variantId`**: Returns `IPostQCReport` for a rendered MP4 video asset.

### 2.4 Publishing & Health Endpoints
- **`POST /api/creative/publish`**: Batch publishes approved variants to target Meta Ad Account via `@metaos/connector-meta`.
- **`GET /api/health/creative`**: Sub-50ms health check probe verifying database connectivity, vector index health, and BullMQ worker readiness.

---

## 3. Real-Time Streaming Protocol (Server-Sent Events)

For streaming research updates, Asset Graph node modifications, and video render progress:
- Endpoint: `GET /api/creative/projects/:projectId/stream`
- Event types: `research_progress`, `blueprint_ready`, `graph_updated`, `render_progress`, `qc_completed`.
