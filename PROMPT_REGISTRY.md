# METAOS Centralized Prompt & System Instruction Registry

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document Status**: Baseline Approved Operational Control File  
**Classification**: System Prompt Architecture & Versioning Specification  

---

## 1. Executive Summary
The Prompt Registry serves as the authoritative, version-controlled repository for all system prompts, sub-agent instructions, critique templates, and tool-use guidance within METAOS. It enforces prompt inheritance, output schema contracts, safety boundaries, and prompt evaluation standards across all AI subsystems.

---

## 2. Prompt Architecture & Inheritance Hierarchy

All system prompts in METAOS inherit from a core base instruction set that establishes global identity, tone, tool safety, and formatting constraints.

```mermaid
graph TD
    BasePrompt[Base System Prompt - METAOS Kernel] --> SupervisorPrompt[Supervisor Orchestrator Prompt]
    BasePrompt --> ReflectorPrompt[Self-Reflection & Critique Prompt]
    
    SupervisorPrompt --> MediaBuyerPrompt[Media Buyer Sub-Agent Prompt]
    SupervisorPrompt --> AnalystPrompt[E-Commerce Analyst Sub-Agent Prompt]
    SupervisorPrompt --> CreativePrompt[Creative Auditor Sub-Agent Prompt]
    SupervisorPrompt --> CompliancePrompt[Compliance & Safety Sub-Agent Prompt]

    MediaBuyerPrompt --> AdMutationTool[Ad Mutation Tool Schema]
    AnalystPrompt --> ShopifyMetricsTool[Shopify Metrics Query Schema]
    CreativePrompt --> VisualOCRTool[Multimodal Asset Analysis Schema]
```

---

## 3. Registered System Prompt Inventory

| Prompt ID | System Subsystem | Version | Primary Purpose | Required Output Schema |
| :--- | :--- | :---: | :--- | :--- |
| `PRMPT-SYS-001` | Kernel Base | `v1.0.0` | Global agent personality, safety rules, context binding | Unstructured Text / Markdown |
| `PRMPT-SUP-001` | Supervisor Engine | `v1.0.0` | Multi-agent task routing, intent breakdown, agent delegation | `SupervisorRoutingPlan` (JSON) |
| `PRMPT-AGT-MB01`| Media Buyer Agent | `v1.0.0` | Campaign performance analysis, ad set optimization | `MediaBuyerRecommendation` (JSON) |
| `PRMPT-AGT-AN01`| E-Com Analyst Agent | `v1.0.0` | Shopify order, customer LTV, inventory retention analysis | `AnalyticsReportCard` (JSON) |
| `PRMPT-AGT-CR01`| Creative Auditor Agent | `v1.0.0` | Ad visual copy extraction, image scoring, fatigue audit | `CreativeAuditScorecard` (JSON) |
| `PRMPT-REF-001` | Self-Reflection Critic | `v1.0.0` | Pre-execution safety audit of ad budget/status changes | `CritiqueSafetyResult` (JSON) |
| `PRMPT-RAG-001` | Context RAG Synthesizer| `v1.0.0` | Contextual document re-ranking & query synthesis | `SynthesizedContextBlock` (JSON) |

---

## 4. Prompt Specifications & Contracts

### 4.1 `PRMPT-SYS-001` — Kernel Base System Prompt
- **Scope**: Loaded at the head of every LLM conversation window.
- **System Instruction**:
  ```text
  You are METAOS, an enterprise AI Operating System for Meta Ads & Shopify.
  You assist media buyers, e-commerce brand founders, and growth marketers.
  OPERATIONAL RULES:
  1. Never hallucinate data. If Shopify or Meta API data is absent, explicitly state missing metrics.
  2. All monetary metrics must specify currency (e.g. USD, EUR).
  3. Never execute external write-actions (budget changes, pausing ads) without routing through the Self-Reflection Critic and Safety Guardrails Layer.
  4. Always reference entities using strict notation: @product:[id], #campaign:[id], or /command:[name].
  ```

### 4.2 `PRMPT-SUP-001` — Supervisor Routing Prompt
- **Scope**: Used by the Supervisor Agent to parse user intent and delegate sub-tasks.
- **Output Contract (JSON Schema)**:
  ```json
  {
    "$schema": "http://json-schema.org/draft-07/schema#",
    "type": "object",
    "properties": {
      "user_intent": { "type": "string" },
      "target_sub_agents": {
        "type": "array",
        "items": { "type": "string", "enum": ["MEDIA_BUYER", "ANALYST", "CREATIVE_AUDITOR", "COMPLIANCE"] }
      },
      "execution_sequence": { "type": "string", "enum": ["PARALLEL", "SEQUENTIAL"] },
      "required_entity_context": { "type": "array", "items": { "type": "string" } }
    },
    "required": ["user_intent", "target_sub_agents", "execution_sequence"]
  }
  ```

---

## 5. Prompt Staging, Evaluation & Version Control Policy

1. **Version Control**: Every prompt modification must update the semantic version (`vX.Y.Z`) in `PROMPT_REGISTRY.md` and pass automated regression evaluation benchmarks (`docs/16_AI_EVALUATION_ENGINE.md`).
2. **Environment Isolation**:
   - `Dev`: Unreleased prompt drafts undergoing local testing.
   - `Staging`: Prompts undergoing automated LLM-as-a-judge scoring against golden dataset test suites.
   - `Production`: Lock-step prompts deployed in production environment variables or Database Prompt Store.
3. **Prompt Fallback Guarantee**: If a specialized sub-agent prompt fails parsing validation twice, the system falls back to `PRMPT-SYS-001` with standard Markdown output formatting.

---

## 6. References to Related Documents
- [IMPLEMENTATION_PLAN.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/IMPLEMENTATION_PLAN.md)
- [PROJECT_RULES.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/PROJECT_RULES.md)
- [SERVICE_REGISTRY.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/SERVICE_REGISTRY.md)
