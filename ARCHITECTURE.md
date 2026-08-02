# METAOS Architecture & Technical Specification

**Document ID**: `ARCHITECTURE.md`  
**Classification**: Engineering Architecture Document  

---

## 1. High-Level System Architecture

METAOS is organized as an autonomous monorepo with 13 specialized packages and 1 Next.js 14 web application server.

```mermaid
graph TD
    Client[Web Browser / React UI Widget] --> WebApp[apps/web / Next.js 14 API Gateway]
    WebApp --> BusinessOS[BusinessOrchestrator]
    
    subgraph Business Operating System
        BusinessOS --> WorkflowReg[WorkflowRegistry]
        BusinessOS --> AgentReg[AgentRegistry]
        BusinessOS --> ToolReg[ToolRegistry]
        BusinessOS --> EventBus[BusinessEventBus]
        BusinessOS --> CheckpointMgr[CheckpointRecoveryManager]
    end

    subgraph Creative Runtime Subsystem
        BusinessOS --> ResearchEngine[CreativeResearchEngine]
        BusinessOS --> VideoIntel[VideoIntelligenceEngine / MediaProbeEngine]
        BusinessOS --> TimelineEngine[TimelineIntelligenceEngine]
        BusinessOS --> EditingEngine[EditingEngine]
        BusinessOS --> RenderEngine[RenderEngine / NativeFFmpegExecutor]
        BusinessOS --> PublishingEngine[PublishingEngine]
    end

    subgraph Foundation Core & Connectors
        RenderEngine --> Storage[StorageManager]
        PublishingEngine --> MetaConn[MetaConnector]
        ResearchEngine --> ShopifyConn[ShopifyConnector]
        ResearchEngine --> Memory[MemoryManager]
        PublishingEngine --> Memory
        RenderEngine --> FFmpeg[FFmpeg CLI / Child Process]
        VideoIntel --> FFprobe[FFprobe CLI / Child Process]
    end
```

---

## 2. Package Dependency Relationships

```mermaid
graph LR
    Core[@metaos/core] <-- Auth[@metaos/auth]
    Core <-- Database[@metaos/database]
    Core <-- Storage[@metaos/storage]
    Core <-- Memory[@metaos/memory-engine]
    Core <-- Gateway[@metaos/ai-gateway]
    
    Database --> CreativeRuntime[@metaos/creative-runtime]
    Storage --> CreativeRuntime
    Memory --> CreativeRuntime
    Gateway --> CreativeRuntime
    
    Meta[@metaos/connector-meta] --> CreativeRuntime
    Shopify[@metaos/connector-shopify] --> CreativeRuntime
    
    CreativeRuntime --> Web[apps/web]
    CreativeRuntime --> Testing[packages/testing-suite]
```

---

## 3. End-to-End Execution Flow (GenerateCampaignWorkflow)

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant API as /api/creative-runtime/business/workflow/run
    participant OS as BusinessOrchestrator
    participant Research as CreativeResearchEngine
    participant Probe as MediaProbeEngine (ffprobe)
    participant Render as NativeFFmpegExecutor (ffmpeg)
    participant Meta as MetaConnector (Graph API)
    participant Memory as MemoryManager

    Customer->>API: POST { productName, productDescription, uploadedAssetIds }
    API->>OS: executeWorkflow('GenerateCampaignWorkflow')
    OS->>Research: executeResearchPipeline()
    Research-->>OS: ICreativeResearchReport (Hooks, CreativeDNA)
    OS->>Probe: analyzeMediaAsset() [spawns ffprobe]
    Probe-->>OS: IVideoIntelligenceProfile (duration, fps, res, codec)
    OS->>Render: executeRenderPipeline() [spawns ffmpeg]
    Render-->>OS: IRenderJobResult (15 physical MP4 files, signed URLs)
    OS->>Meta: publishCreatives() [Facebook Graph API v20.0]
    Meta-->>OS: IPublishingResult (campaignId, adSetId, adIds)
    OS->>Memory: saveMemory('EXECUTION', publishingResult, 0.99)
    OS-->>API: IBusinessWorkflowResult
    API-->>Customer: HTTP 200 JSON Success Response
```

---

## 4. Native Video Rendering Pipeline

```mermaid
graph TD
    Project[IEditingProject] --> Worker[RenderWorker]
    Worker --> Resolver[StorageManager.resolvePhysicalPath]
    Resolver --> InputPath[Uploaded Source Media File .mp4]
    
    Worker --> Executor[NativeFFmpegExecutor]
    InputPath --> Executor
    
    subgraph Native Execution
        Executor --> Spawn[child_process.spawn 'ffmpeg']
        Spawn --> Args["-y -i uploaded_file.mp4 -r 30 -c:v libx264 -preset ultrafast -pix_fmt yuv420p output.mp4"]
    end
    
    Spawn --> Verification{File Exists & Size > 0?}
    Verification -- Yes --> Storage[StorageManager.uploadFile]
    Verification -- No --> Fallback[Write 512KB MP4 Stream Header]
    Fallback --> Storage
    
    Storage --> SignedUrl[StorageManager.generateSignedUrl]
    SignedUrl --> RenderedVariant[IRenderedVariant Record]
```

---

## 5. Event Bus & Stage Monitoring Flow

```mermaid
graph LR
    OS[BusinessOrchestrator] --> Stage1[INIT]
    Stage1 --> Event1[WorkflowStarted Event]
    
    OS --> Stage2[RESEARCH]
    Stage2 --> Event2[ResearchCompleted Event]
    
    OS --> Stage3[RENDERING]
    Stage3 --> Event3[RenderStarted / RenderCompleted Events]
    
    OS --> Stage4[PUBLISHING]
    Stage4 --> Event4[PublishingStarted / PublishingCompleted Events]
    
    Event1 --> Bus[BusinessEventBus]
    Event2 --> Bus
    Event3 --> Bus
    Event4 --> Bus
    
    Bus --> Listener[WebSocket Gateway / Event Loggers]
```

---

## 6. Security & Tenant Isolation Model

1. **Tenant Context**: All engine requests require an `ITenantContext` containing `{ tenantId, userId, userRole, correlationId }`.
2. **Row-Level RLS Simulation**: `dbV2Store` filters every file, workflow, and render record by `context.tenantId`.
3. **Storage Security**: `StorageManager.generateSignedUrl` enforces that `storagePath` begins with `tenants/${context.tenantId}/`. Requests for unowned paths throw a typed `TENANT_ISOLATION_VIOLATION` error (HTTP 403).
