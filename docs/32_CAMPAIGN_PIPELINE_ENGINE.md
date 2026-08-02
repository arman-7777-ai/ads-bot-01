# METAOS Master System Architecture Specification: Campaign Pipeline Engine

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-32-CAMPAIGN-PIPELINE`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Modular Campaign Creation & Execution Pipeline Standard  

---

## 1. Executive Summary
The Campaign Pipeline Engine (`@metaos/workflow-engine/campaigns`) automates end-to-end Meta Ads campaign creation, audience targeting, creative matrix generation, policy compliance checking, and publishing. Designed as a 15-stage modular pipeline, media buyers can execute standardized campaign creation runs or customize stage sequences according to brand requirements.

---

## 2. 15-Stage Campaign Pipeline Topology

```mermaid
graph TD
    Stage1[1. Product & SKU Selection] --> Stage2[2. E-Com Margin & COGS Audit]
    Stage2 --> Stage3[3. Audience & Demographics Analysis]
    Stage3 --> Stage4[4. Competitor Creative Benchmarking]
    Stage4 --> Stage5[5. Offer & Angles Generation]
    Stage5 --> Stage6[6. Creative Strategy Formulation]
    Stage6 --> Stage7[7. Visual Hook Scripting]
    Stage7 --> Stage8[8. Copywriting & Headline Matrix]
    Stage8 --> Stage9[9. Multimodal Asset Assembly]
    Stage9 --> Stage10[10. Compliance & Meta Policy Audit]
    Stage10 --> Stage11[11. Pre-Flight Scoring & Self-Reflection]
    Stage11 --> Stage12[12. Human-in-the-Loop Approval Modal]
    Stage12 --> Stage13[13. Meta Graph API Campaign Push]
    Stage13 --> Stage14[14. Real-time Attribution Monitoring]
    Stage14 --> Stage15[15. Automated ROAS Learning Feedback]
```

---

## 3. Modular Pipeline Stage Specifications

- **Stages 1–3 (Research & Margin Audit)**: Reads Shopify inventory, COGS, and historical ROAS to establish break-even CPA targets.
- **Stages 4–8 (Creative Matrix Generation)**: Generates 5 distinct angle variations (e.g. Social Proof, Feature Focus, Problem-Agitate-Solve) paired with 3 headline variants per angle.
- **Stages 9–12 (Compliance & HITL Checkpoints)**: Runs automated Meta policy check, Self-Reflection score calculation, and opens an interactive Campaign Approval Drawer in the UI.
- **Stages 13–15 (Publishing & Feedback)**: Pushes structured campaign payload to Meta Graph API and registers 15-minute tracking jobs.

---

## 4. References to Related Documents
- [09_META_CONNECTOR.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/09_META_CONNECTOR.md)
- [14_AGENT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/14_AGENT_SYSTEM.md)
- [31_WORKFLOW_ENGINE_AND_TEMPLATES.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/31_WORKFLOW_ENGINE_AND_TEMPLATES.md)
