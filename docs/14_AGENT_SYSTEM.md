# METAOS Master System Architecture Specification: Multi-Agent System Architecture

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-14-AGENT-SYSTEM`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Multi-Agent Architecture & Specialist Execution Standard  

---

## 1. Executive Summary
The Agent System (`@metaos/agent-orchestrator`) forms the core execution framework of METAOS. Operating as a model-agnostic, distributed multi-agent intelligence layer, it coordinates domain-specialized sub-agents (Media Buyer Agent, E-Commerce Analyst Agent, Creative Auditor Agent, Compliance Agent) under the direction of the Supervisor Agent. The framework enforces strict token budgets, resource limits, parallel/sequential execution contracts, tool call validation, and model provider abstraction (OpenAI, Anthropic Claude, Google Gemini, Local Ollama/vLLM).

---

## 2. Canonical 20-Step Intelligence Pipeline

Every user prompt entering METAOS flows through a single canonical execution pipeline:

```mermaid
graph TD
    Step1[1. User Request Received] --> Step2[2. Intent Detection]
    Step2 --> Step3[3. Entity Resolution @product, #campaign]
    Step3 --> Step4[4. Context Assembly & Token Budgeting]
    Step4 --> Step5[5. Memory Retrieval - Episodic & Working]
    Step5 --> Step6[6. Knowledge Retrieval - Hybrid Vector RAG]
    Step6 --> Step7[7. Connector State Retrieval - Shopify & Meta]
    Step7 --> Step8[8. Workflow Selection & State Machine Check]
    Step8 --> Step9[9. Planner Agent - Multi-Step Decomposition]
    Step9 --> Step10[10. Supervisor Agent - Sub-Task Assignment]
    Step10 --> Step11[11. Specialist Sub-Agents Execution]
    Step11 --> Step12[12. AI Evaluation Engine Inspection]
    Step12 --> Step13[13. AI Scoring Engine Score Calculation]
    Step13 --> Step14[14. Self-Reflection & Critique Verification]
    Step14 --> Step15[15. AI Safety & Guardrails Validation]
    Step15 --> Step16[16. Structured Output Generation - JSON Schema]
    Step16 --> Step17[17. SSE Streaming Response to Workspace]
    Step17 --> Step18[18. Episodic Memory Consolidation]
    Step18 --> Step19[19. Cost & Token Usage Metering]
    Step19 --> Step20[20. OpenTelemetry Trace Flush]
```

---

## 3. Model-Agnostic LLM Provider Abstraction Layer

To prevent vendor lock-in to OpenAI, all sub-agents interact with LLM providers exclusively through the abstract `ILLMProviderAdapter` interface:

```typescript
// Shared Interface Contract (packages/agent-orchestrator)
export interface ILLMProviderAdapter {
  readonly providerId: string; // "openai" | "anthropic" | "gemini" | "ollama" | "vllm"
  
  generateCompletion(
    request: LLMCompletionRequest
  ): Promise<LLMCompletionResponse>;

  streamCompletion(
    request: LLMCompletionRequest
  ): AsyncIterableIterator<LLMStreamChunk>;

  countTokens(text: string): number;
}
```

---

## 4. Specialist Sub-Agent Inventory & Contracts

```mermaid
graph TD
    Supervisor[Supervisor Orchestrator Agent] --> MediaBuyer[Media Buyer Agent]
    Supervisor --> Analyst[E-Commerce Analyst Agent]
    Supervisor --> CreativeAuditor[Creative Auditor Agent]
    Supervisor --> ComplianceAgent[Compliance & Policy Agent]

    MediaBuyer --> MetaTool[Meta Ads API Tools]
    Analyst --> ShopifyTool[Shopify GraphQL Tools]
    CreativeAuditor --> OCRTool[Multimodal Vision OCR Tools]
    ComplianceAgent --> PolicyTool[Meta Ad Policy Guidelines]
```

### 4.1 Media Buyer Specialist Agent
- **Purpose**: Analyzes CPA, ROAS, budget scaling, bid strategy, and ad set placement performance.
- **Capabilities**: Target audience expansion, campaign budget scaling, ad set pausing, and bid adjustments.

### 4.2 E-Commerce Analyst Specialist Agent
- **Purpose**: Evaluates Shopify net contribution margin, COGS, customer acquisition payback, and AOV trends.
- **Capabilities**: Inventory velocity analysis, order frequency tracking, customer cohort analysis.

### 4.3 Creative Auditor Specialist Agent
- **Purpose**: Audits visual ad assets, static image contrast, video frame hooks, ad copy fatigue, and CTR decay.
- **Capabilities**: Image OCR, vision copy analysis, ad variant comparison, thumbnail recommendation.

### 4.4 Compliance & Policy Specialist Agent
- **Purpose**: Verifies proposed ad copy and landing page URLs against Meta Advertising Standards and FTC guidelines.
- **Capabilities**: Restricted keyword detection, claim verification, landing page visual checking.

---

## 5. Agent Resource Control, Budgets & Arbitration

1. **Token & Cost Allocation**: Every execution plan receives a hard token cap (e.g. 8,000 tokens) and cost cap ($0.05 per prompt run). Exceeding budget triggers immediate execution halt and fallback response.
2. **Timeouts & Cancellation**: Sub-agent tasks enforce a 30-second timeout. Users can issue abort signals (`AbortController`) to cancel active agent execution.
3. **Supervisor Arbitration**: If two sub-agents produce conflicting suggestions (e.g. Media Buyer recommends budget increase while E-Com Analyst warns of inventory depletion), the Supervisor Agent invokes an explicit Arbitration Policy prioritizing inventory constraints over ad spend expansion.

---

## 6. References to Related Documents
- [15_SUPERVISOR_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/15_SUPERVISOR_SYSTEM.md)
- [18_SELF_REFLECTION_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/18_SELF_REFLECTION_ENGINE.md)
- [19_AI_SAFETY_AND_GUARDRAILS.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/19_AI_SAFETY_AND_GUARDRAILS.md)
- [20_PROMPT_STANDARDS_AND_REGISTRY.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/20_PROMPT_STANDARDS_AND_REGISTRY.md)
