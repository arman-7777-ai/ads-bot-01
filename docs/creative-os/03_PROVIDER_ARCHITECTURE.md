# Creative OS — Pluggable Provider Architecture

**Document ID**: `docs/creative-os/03_PROVIDER_ARCHITECTURE.md`  
**Classification**: Backend & AI Architecture Specification  
**Status**: Approved Official Blueprint  

---

## 1. Provider-Driven Architectural Mandate

Creative OS is **100% provider-driven**. Zero hardcoded vendor dependencies exist within domain logic. Every AI capability, image/video generator, speech synthesizer, transcription engine, OCR tool, video editing renderer, and cloud storage bucket is abstracted behind standardized TypeScript interfaces under `@metaos/ai-gateway` and `@metaos/creative-engine`.

If a new video model (e.g. OpenAI Sora, Luma Dream Machine) or editing renderer is introduced, it is integrated by writing a new provider adapter class. Domain services and specialist agents remain completely untouched.

---

## 2. Provider Mesh Topology

```
                               ┌────────────────────────────────────────┐
                               │  Creative Engine Domain Business Logic │
                               └───────────────────┬────────────────────┘
                                                   │
                                                   ▼
                               ┌────────────────────────────────────────┐
                               │   Universal Provider Registry & Mesh   │
                               └───────────────────┬────────────────────┘
                                                   │
     ┌───────────┬───────────┬───────────┬─────────┼───────────┬───────────┬───────────┐
     ▼           ▼           ▼           ▼         ▼           ▼           ▼           ▼
 [LLM]       [Vision]    [Image Gen] [Video Gen] [Speech] [Transcription] [OCR]    [Editing]
 Adapter     Adapter     Adapter     Adapter     Adapter   Adapter        Adapter   Adapter
 ├──OpenAI   ├──GPT-4o   ├──FLUX.1   ├──Runway   ├──11Labs ├──Whisper     ├──Tesseract├──FFmpeg
 ├──Claude   └──Gemini   ├──Midj.    ├──Pika     └──OpenAI └──Deepgram    └──CloudVis └──Remotion
 └──Gemini               └──DALL-E   └──Luma
```

---

## 3. Standardized Provider Adapter Interfaces

### 3.1 Base Provider Adapter Contract

```typescript
export type ProviderCategory =
  | 'LLM'
  | 'VISION'
  | 'IMAGE_GEN'
  | 'VIDEO_GEN'
  | 'SPEECH'
  | 'TRANSCRIPTION'
  | 'OCR'
  | 'EMBEDDING'
  | 'EDITING'
  | 'STORAGE';

export interface IProviderAdapter {
  readonly providerId: string;
  readonly providerName: string;
  readonly category: ProviderCategory;
  healthCheck(): Promise<{ isHealthy: boolean; latencyMs: number; statusMessage?: string }>;
}
```

### 3.2 Capability-Specific Interfaces

#### LLM Provider Adapter (`ILLMProviderAdapter`)
```typescript
export interface ILLMCompletionOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  responseFormat?: { type: 'json_object' | 'text' };
  jsonSchema?: Record<string, unknown>;
}

export interface ILLMProviderAdapter extends IProviderAdapter {
  generateCompletion(prompt: string, options?: ILLMCompletionOptions): Promise<{ text: string; tokenUsage: { input: number; output: number } }>;
}
```

#### Video Generation Provider Adapter (`IVideoGenProviderAdapter`)
```typescript
export interface IVideoGenParams {
  prompt: string;
  imagePromptUrl?: string;
  aspectRatio: '9:16' | '16:9' | '1:1';
  durationSeconds: number;
  motionIntensity?: number;
}

export interface IVideoGenProviderAdapter extends IProviderAdapter {
  generateVideo(params: IVideoGenParams): Promise<{ videoUrl: string; jobId: string }>;
  checkJobStatus(jobId: string): Promise<{ status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'; videoUrl?: string; error?: string }>;
}
```

#### Video Editing & Rendering Provider Adapter (`IVideoEditingProviderAdapter`)
```typescript
export interface IRenderGraphOptions {
  graphId: string;
  tenantId: string;
  dirtyNodeIds: string[];
  outputFormat: 'mp4' | 'webm';
  targetResolution: { width: number; height: number };
}

export interface IVideoEditingProviderAdapter extends IProviderAdapter {
  renderAssetGraph(options: IRenderGraphOptions): Promise<{ renderUrl: string; durationSeconds: number; renderTimeMs: number }>;
}
```

---

## 4. Provider Registry & Circuit Breakers

The `ProviderRegistry` manages dynamic fallback routing, rate limiting, and circuit breaker isolation:
- If `RunwayGen3Adapter` returns a rate-limit (HTTP 429) or circuit breaker failure (> 10% error rate over 60s), `ProviderRegistry` automatically routes video generation requests to `Pika15Adapter` or `LumaDreamMachineAdapter`.
- Token-bucket rate limiters prevent API quota exhaustion across external providers.
