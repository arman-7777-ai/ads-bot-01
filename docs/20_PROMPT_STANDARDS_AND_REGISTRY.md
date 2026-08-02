# METAOS Master System Architecture Specification: Prompt Architecture & Registry Standards

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-20-PROMPT-STANDARDS`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: System Prompt Software Architecture & Registry Standard  

---

## 1. Executive Summary
This document establishes the architecture for system prompts, sub-agent instructions, critique templates, and tool guidelines within METAOS. Treating prompt engineering as a disciplined software architecture, this specification codifies prompt inheritance, variable substitution, environment separation (Dev/Staging/Prod), JSON Schema output contracts, automated regression testing, and version control policies.

---

## 2. Prompt Software Architecture & Inheritance Layout

```
packages/agent-orchestrator/prompts/
├── base/
│   └── kernel-base.prompt.ts             # Global identity, safety rules & context binding
├── supervisor/
│   ├── intent-classifier.prompt.ts       # Intent decomposition prompt
│   └── supervisor-routing.prompt.ts      # Sub-task assignment & consensus prompt
├── agents/
│   ├── media-buyer.prompt.ts             # Specialist Media Buyer instructions
│   ├── ecom-analyst.prompt.ts            # Specialist E-Com Analyst instructions
│   ├── creative-auditor.prompt.ts        # Specialist Creative Auditor instructions
│   └── compliance-agent.prompt.ts        # Specialist Compliance instructions
├── reflection/
│   └── self-critique.prompt.ts           # Pre-flight reflection verification prompt
└── schemas/
    ├── media-buyer-output.schema.json    # JSON Schema contracts
    ├── analyst-output.schema.json
    └── audit-scorecard.schema.json
```

---

## 3. Prompt Template Engineering & Variable Contracts

All system prompts are constructed as typed template functions accepting strict variable inputs:

```typescript
// Shared Prompt Contract (packages/agent-orchestrator)
export interface BasePromptVariables {
  tenantId: string;
  currentDate: string;
  storeCurrency: string;
  activeTargetROAS: number;
  availableSKUContext: string;
  recentEpisodicMemories: string[];
}
```

---

## 4. Environment Staging & Prompt Regression Testing

1. **Prompt Versioning**: Every prompt update increments the version string (`vX.Y.Z`) in [PROMPT_REGISTRY.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/PROMPT_REGISTRY.md).
2. **Automated Regression Suite**: Prompt modifications run against a test suite of 500+ golden e-commerce scenarios. Output accuracy, JSON schema validity, and hallucination scores must meet or exceed baseline standards before promotion to production.

---

## 5. References to Related Documents
- [14_AGENT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/14_AGENT_SYSTEM.md)
- [16_AI_EVALUATION_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/16_AI_EVALUATION_ENGINE.md)
- [PROMPT_REGISTRY.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/PROMPT_REGISTRY.md)
