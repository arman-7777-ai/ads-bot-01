# METAOS Production Audit — Provider Layer & AI Gateway

**Document ID**: `docs/production-readiness/04_PROVIDER_LAYER_AUDIT.md`  
**Target Package**: `@metaos/ai-gateway` (`packages/ai-gateway`)  
**Status**: Audit Complete — Remediation Required  

---

## 1. Source Code Inspection Findings

Inspection of `@metaos/ai-gateway` and `@metaos/agent-orchestrator` reveals:

### Fully Working:
- Basic OpenAI SDK wrapper in `LLMProvider`.

### Broken / Mocked / Architectural Gaps:
- **Hardcoded OpenAI Dependency**: AI capabilities route directly to OpenAI API calls without a vendor-agnostic adapter layer (`ILLMProviderAdapter`).
- **Missing Capability Adapters**: Zero provider adapters implemented for Vision, Image Generation (FLUX/DALL-E), Video Generation (Runway/Pika), Speech (ElevenLabs), Transcription (Whisper/Deepgram), OCR, and Video Editing.
- **Missing Circuit Breakers**: External LLM calls lack sliding window circuit breakers (`CircuitBreakerOpenError`) to handle provider downtime gracefully.

---

## 2. Production Backlog Items

### ISSUE-PROV-01: Build Pluggable Provider Adapter Mesh & Gateway Registry
- **Priority**: P0
- **Severity**: High
- **Root Cause**: Codebase calls OpenAI SDK directly, creating vendor lock-in and vulnerability during provider outages.
- **Files Affected**: `packages/ai-gateway/src/index.ts`, `packages/agent-orchestrator/src/llm-provider.ts`
- **Dependencies**: `@metaos/core`
- **Risk**: Total system blackout if OpenAI API experiences downtime.
- **Estimated Complexity**: High (4 Days)
- **Implementation Strategy**: Instantiate `ProviderRegistry` and implement provider adapters for OpenAI, Anthropic, Gemini, ElevenLabs, Whisper, and FFmpeg with automatic fallback routing.
- **Acceptance Criteria**: Dynamic provider failover verified; zero hardcoded vendor calls in specialist agents.
- **Testing Strategy**: Mock unit test suite simulating provider outages and verifying fallback selection.
