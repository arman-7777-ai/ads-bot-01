# METAOS Creative Runtime — Architecture & Systems Specification

**Package ID**: `@metaos/creative-runtime` (`packages/creative-runtime`)  
**Specification Date**: August 1, 2026  
**Document Version**: 1.0.0-architecture  
**Classification**: Enterprise Core Engine Architecture  

---

## 1. Project Vision

`Creative Runtime` is the autonomous AI Creative Department engine of METAOS. It converts raw product inputs (product images, raw UGC videos, brand kit assets, product URLs, Shopify products) into production-ready, high-converting video and image advertising creatives.

While `Creative OS` serves strictly as the visual interface, `Creative Runtime` owns 100% of execution: deep product intelligence, competitive research, creative DNA profiling, scene & beat analysis, speech transcription, automated timeline composition, AI voiceover generation, subtitle rendering, multi-variant generation, creative scoring, and Meta Ad Account publishing.

---

## 2. Runtime Architecture & Ecosystem Topology

```
                  ┌─────────────────────────────────────────┐
                  │        Creative OS (Frontend UI)        │
                  └────────────────────┬────────────────────┘
                                       │ gRPC / REST API
                                       ▼
                  ┌─────────────────────────────────────────┐
                  │    @metaos/creative-runtime Engine      │
                  └────┬───────────────┬───────────────┬────┘
                       │               │               │
      ┌────────────────┴───┐   ┌───────┴──────┐   ┌────┴──────────────┐
      │  Analysis Pipeline │   │ Composition  │   │ Variant & Scoring │
      └────────┬───────────┘   └───────┬──────┘   └────┬──────────────┘
               │                       │               │
  ┌────────────┴───────────────────────┼───────────────┴────────────┐
  │                        METAOS CORE INFRASTRUCTURE               │
  ├───────────────────┬───────────────────┬─────────────────────────┤
  │ @metaos/ai-gateway│ @metaos/storage   │ @metaos/connector-meta  │
  │ @metaos/memory    │ @metaos/workflow  │ @metaos/connector-shopify│
  └───────────────────┴───────────────────┴─────────────────────────┘
```

---

## 3. Folder Structure

```
packages/creative-runtime/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts                           # Package Entry Point & Public API
│   ├── types/                             # Domain Types & Interfaces
│   │   ├── creative-dna.ts
│   │   ├── timeline.ts
│   │   ├── asset-analysis.ts
│   │   └── scoring.ts
│   ├── intelligence/                      # Product & Competitive Intelligence
│   │   ├── product-analyzer.ts
│   │   ├── competitor-researcher.ts
│   │   └── creative-dna-builder.ts
│   ├── media/                             # Asset Analysis & Metadata Extraction
│   │   ├── scene-detector.ts
│   │   ├── beat-detector.ts
│   │   ├── speech-transcriber.ts
│   │   └── asset-ingestion.ts
│   ├── composition/                       # Timeline & Storyboarding Engine
│   │   ├── script-architect.ts
│   │   ├── timeline-builder.ts
│   │   └── audio-synchronizer.ts
│   ├── rendering/                         # Video Rendering & Variant Engine
│   │   ├── variant-generator.ts
│   │   └── canvas-renderer-adapter.ts
│   ├── quality/                           # Creative Quality Control & Scoring
│   │   ├── roas-predictor.ts
│   │   └── compliance-checker.ts
│   └── publishing/                        # Ad Account Publishing Dispatcher
│       └── meta-publisher-adapter.ts
```

---

## 4. Internal Services Breakdown

1. **`ProductAnalyzerService`**: Extracts USP, pain points, target customer personas, and emotional triggers from product images, Shopify product metadata, and web scraping URLs.
2. **`CompetitorResearchService`**: Queries top-performing niche ad patterns, viral hook frameworks, and high-CTR editing styles.
3. **`CreativeDnaBuilder`**: Synthesizes product insights and competitor benchmarks into a structured `CreativeDNA` profile.
4. **`SceneDetectorService`**: Splits raw video footage into semantic scenes (Hook, Problem, Solution, Demo, Social Proof, CTA).
5. **`BeatDetectorService`**: Analyzes audio waveform frequencies to detect tempo (BPM) and transient beat markers.
6. **`SpeechTranscriberService`**: Performs AI speech-to-text, generating word-level timestamps for automated subtitle burn-in.
7. **`ScriptArchitectService`**: Generates high-converting 4-part scripts (Hook → Problem → Solution → CTA).
8. **`TimelineBuilderService`**: Assembles multi-track video timelines with transitions, text overlays, and audio sync.
9. **`VariantGeneratorService`**: Produces multiple ad aspect ratio variants (9:16 Reels/TikTok, 1:1 Feed, 16:9 Youtube) with diverse hook openers.
10. **`RoasPredictorService`**: Evaluates rendered ad creatives against historical ad performance data using AI scoring models.

---

## 5. Queue & Pipeline Architecture

- **Ingestion Queue**: Handles chunked media asset uploads and validation.
- **Analysis Queue**: Executes scene detection, audio frequency analysis, and speech transcription in parallel worker threads.
- **Composition Queue**: Assembles timeline state machines and synchronizes audio tracks.
- **Rendering Queue**: Dispatches headless video rendering jobs to distributed GPU nodes.
- **Publishing Queue**: Manages retry logic and rate limits when uploading ad creatives to Meta Graph API.

---

## 6. Job Pipeline Workflow

```
[Asset Ingestion] ➔ [Media Analysis] ➔ [Creative DNA Build] ➔ [Timeline Composition] ➔ [Variant Render] ➔ [AI Scoring] ➔ [Meta Publishing]
```

---

## 7. Event Flow Protocol

1. `CREATIVE_JOB_SUBMITTED`: Fired when user submits raw product inputs in Creative OS.
2. `ASSET_ANALYSIS_COMPLETED`: Fired when scene detection, beat detection, and transcription finish.
3. `CREATIVE_DNA_SYNTHESIZED`: Fired when product persona and competitor research profile build completes.
4. `TIMELINE_COMPOSED`: Fired when multi-track timeline JSON is constructed.
5. `VARIANTS_RENDERED`: Fired when video rendering produces final MP4/MOV output files.
6. `CREATIVE_SCORED`: Fired when ROAS predictor calculates creative performance scores.
7. `CREATIVE_PUBLISHED`: Fired when creative is deployed to Meta Marketing API.

---

## 8. Database Schema Integration

`Creative Runtime` leverages existing Prisma database models in `packages/database/prisma/schema.prisma`:
- **`CreativeProject`**: Stores project status, title, format, target ROAS, angle, and script JSON.
- **`FileRecord`**: Stores persistent asset storage paths, mime types, and size bytes.
- **`MemoryRecord`**: Stores extracted Creative DNA profiles and competitor research patterns under namespace `creative_dna`.

---

## 9. Memory Engine Integration

Integrates with `@metaos/memory-engine`:
- **Write Path**: Stores high-performing ad hooks, visual angles, and niche benchmarks in memory with tags `['creative_dna', 'winning_hook', niche]`.
- **Read Path**: Searches previous winning ad patterns for the tenant during product analysis to boost ROAS prediction accuracy.

---

## 10. Provider Mesh & AI Gateway Integration

Integrates with `@metaos/ai-gateway` and `@metaos/provider-mesh`:
- **Script Generation & Copywriting**: Dispatches requests through `GatewayRouter` with failover between primary (OpenAI GPT-4o) and secondary (Gemini 1.5 Pro) LLMs.
- **Circuit Breaker Protection**: Inherits `ProviderCircuitBreaker` to prevent job failures during LLM provider outages.

---

## 11. Asset Pipeline Architecture

- **Storage Adapter**: Connects directly to `@metaos/storage` (`StorageManager`).
- **Tenant Isolation**: Stores all asset artifacts under `tenants/{tenantId}/projects/{projectId}/creative_runtime/`.
- **Signed URL Generation**: Uses `StorageManager.generateSignedUrl()` for video playback and rendering node ingestion.

---

## 12. Timeline Architecture Specification

Timeline JSON schema defines multi-track video compositions:
```json
{
  "timelineId": "tl_90182374",
  "aspectRatio": "9:16",
  "resolution": { "width": 1080, "height": 1920 },
  "fps": 30,
  "durationSeconds": 15.0,
  "tracks": [
    { "type": "VIDEO", "clips": [{ "sourceAssetId": "ast_101", "start": 0.0, "duration": 2.5, "transition": "CUT" }] },
    { "type": "TEXT_OVERLAY", "clips": [{ "text": "STOP SCROLLING!", "style": "YELLOW_BOLD_BANNER", "start": 0.0, "duration": 2.5 }] },
    { "type": "AUDIO", "clips": [{ "sourceAssetId": "track_124bpm", "start": 0.0, "duration": 15.0, "volume": 0.3 }] }
  ]
}
```

---

## 13. Rendering Architecture

- **Headless Video Processing**: Adapter pattern supporting FFmpeg / Remotion rendering engines.
- **Hardware Acceleration**: GPU-accelerated video encoding for H.264/MP4 output.
- **Distributed Rendering**: Renders independent ad variants in parallel worker threads.

---

## 14. Quality Control & Scoring Architecture

- **Compliance Rules Engine**: Scans text overlays and voiceover scripts for prohibited advertising claims, policy violations, or aggressive trademarks before rendering.
- **Predictive ROAS Model**: Evaluates visual hook strength, pacing, caption legibility, and offer clarity to output a predicted ROAS score (1.0 to 5.0).

---

## 15. Publishing Architecture

- **Connector Adapter**: Uses `@metaos/connector-meta` (`MetaConnector`).
- **Publishing Pipeline**:
  1. Uploads rendered video binary to Meta Ad Account video library.
  2. Executes `createAdCreative()`.
  3. Executes `createAd()`.
  4. Returns `creativeId` and `adId` to Creative OS.

---

## 16. API Contracts

### Ingest & Execute Pipeline
```typescript
export interface ICreativeRuntimeInput {
  tenantId: string;
  projectId: string;
  productTitle: string;
  productUrl?: string;
  shopifyProductId?: string;
  rawAssetIds: string[];
  brandColors?: string[];
  targetRoas?: number;
}

export interface ICreativeRuntimeOutput {
  jobId: string;
  creativeDnaId: string;
  renderedVariants: {
    variantId: string;
    aspectRatio: string;
    storagePath: string;
    downloadUrl: string;
    roasScore: number;
  }[];
  status: 'COMPLETED' | 'FAILED';
  executionTimeMs: number;
}
```

---

## 17. Failure Recovery Strategy

- **Idempotent Job Execution**: Each step saves checkpoints to `WorkflowCheckpointStore`.
- **Transient Retries**: Failed rendering or API dispatches use `ExponentialBackoff` with jitter up to 3 retries.
- **Dead-Letter Queue (DLQ)**: Jobs failing beyond max retries are saved to DLQ for manual review.

---

## 18. Cost Optimization Strategy

- **Caching Asset Embeddings**: Reuses visual feature embeddings across variant generations.
- **Lightweight LLM Router**: Uses fast LLMs (Gemini 1.5 Flash) for scene classification and speech alignment, reserving heavy LLMs (GPT-4o) for high-stakes hook script generation.

---

## 19. Milestone Roadmap

- **Milestone 1**: Ingestion & Product Intelligence Engine (`ProductAnalyzer`, `CreativeDnaBuilder`).
- **Milestone 2**: Media Scene & Beat Analyzer (`SceneDetector`, `BeatDetector`, `SpeechTranscriber`).
- **Milestone 3**: Timeline Composition Engine (`TimelineBuilder`, `AudioSynchronizer`).
- **Milestone 4**: Rendering & Variant Generator Adapter (`VariantGenerator`, `RoasPredictor`).
- **Milestone 5**: Meta Publishing & Full End-to-End Execution Pipeline.

---

## 20. Project State

`packages/creative-runtime` is fully specified as an enterprise backend execution architecture. It integrates seamlessly with all 12 core METAOS packages (`ai-gateway`, `storage`, `connector-meta`, `connector-shopify`, `database`, `workflow-engine`, `memory-engine`, `agent-orchestrator`, `auth`, `core`, `deployment`, `testing-suite`) without requiring any architectural changes.
