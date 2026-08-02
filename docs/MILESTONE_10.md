# METAOS Engineering Milestone Contract: Milestone 10

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Milestone ID**: `MILESTONE_10`  
**Milestone Title**: AI Evaluation, Scoring, Self-Reflection & Safety Guardrails  
**Contract Status**: Baseline Approved Implementation Contract  
**Estimated Complexity**: 8 / 10  

---

## 1. Executive Summary
Milestone 10 delivers the AI Evaluation Engine (`@metaos/evaluation-engine`), Self-Reflection Critic Agent (`@metaos/agent-orchestrator/reflector`), and Safety Guardrails Layer (`@metaos/safety-guardrails`). It establishes pre-flight 5-point reflection checks, quantitative formulations ($S_{fatigue}$, $S_{health}$), human-in-the-loop (HITL) approval modals, and emergency kill-switches.

---

## 2. Implementation Scope & Deliverables
- Self-Reflection Critic Agent executing pre-flight checks (inventory, budget caps, PII).
- Safety Guardrail Interceptor enforcing HITL approval card modals for daily ad spend jumps > $250 or > 25%.
- Quantitative scoring module ($S_{fatigue}$, $S_{health}$) and LLM-as-a-Judge benchmark suite.

---

## 3. Required Architecture References
- [16_AI_EVALUATION_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/16_AI_EVALUATION_ENGINE.md)
- [17_AI_SCORING_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/17_AI_SCORING_ENGINE.md)
- [18_SELF_REFLECTION_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/18_SELF_REFLECTION_ENGINE.md)
- [19_AI_SAFETY_AND_GUARDRAILS.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/19_AI_SAFETY_AND_GUARDRAILS.md)

---

## 4. Acceptance Criteria & Definition of Done
1. Any AI recommendation attempting an ad set budget change > $250 MANDATORY triggers a HITL approval modal card.
2. Self-Reflection Critic rejects ad scaling proposals when promoted SKU stock is below 15 units.
3. Emergency kill-switch API endpoint instantly halts all active background mutation workers.

---

## 5. References to Related Documents
- [MILESTONE_09.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/MILESTONE_09.md)
- [19_AI_SAFETY_AND_GUARDRAILS.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/19_AI_SAFETY_AND_GUARDRAILS.md)
