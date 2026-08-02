# METAOS Master System Architecture Specification: Product Operating Model

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-38-PRODUCT-OPERATING-MODEL`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: End-to-End User Experience & Operational Journey Standard  

---

## 1. Executive Summary
The Product Operating Model bridges engineering architecture with the end-to-end user experience of METAOS. It maps the complete user journey from initial sign-up and multi-store OAuth connection, through automated store indexing, interactive workspace queries, AI campaign generation, human-in-the-loop (HITL) approval workflows, real-time attribution tracking, and long-term organizational learning.

---

## 2. End-to-End User Operational Lifecycle

```mermaid
graph TD
    Step1[Stage 1: Sign-Up & Multi-Tenant Onboarding] --> Step2[Stage 2: Connect Shopify & Meta Accounts]
    Step2 --> Step3[Stage 3: Automated Catalog & Historical Ingestion Sync]
    Step3 --> Step4[Stage 4: Workspace Query & Mention Analysis @sku #campaign]
    Step4 --> Step5[Stage 5: Multi-Agent Recommendation & Safety Critique]
    Step5 --> Step6[Stage 6: HITL Interactive Approval Modal]
    Step6 --> Step7[Stage 7: External Ad Account Mutation Execution]
    Step7 --> Step8[Stage 8: Real-Time Attribution & Anomaly Monitoring]
    Step8 --> Step9[Stage 9: Long-Term Episodic Memory Consolidation]
```

---

## 3. Detailed Journey Phase Specifications

### 3.1 Stage 1–3: Onboarding, Authorization & Ingestion
- **User Experience**: User signs up via Clerk, connects Shopify store and Meta Ad Account in under 60 seconds.
- **System Action**: Triggers background JSONL bulk export and initial 90-day insights sync. Vectorizes product catalog into `pgvector`.

### 3.2 Stage 4–6: Interactive Intelligence & Safety Verification
- **User Experience**: Media buyer asks: *"Audit ad fatigue on #campaign:4412 and scale budget on @product:runner by 20%"*.
- **System Action**: Supervisor orchestrates sub-agents. Self-Reflection Critic checks inventory and spend caps. Opens HITL Approval Drawer for changes exceeding $250.

### 3.3 Stage 7–9: Execution, Monitoring & Organizational Learning
- **User Experience**: User clicks "Approve & Scale". Ad budget updates on Meta Ads instantly.
- **System Action**: Pushes mutation via Meta Graph API; logs immutable record in `audit_logs` and `episodic_memory`. System updates learning weights based on 14-day ROAS outcome.

---

## 4. References to Related Documents
- [01_PRODUCT_REQUIREMENTS.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/01_PRODUCT_REQUIREMENTS.md)
- [14_AGENT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/14_AGENT_SYSTEM.md)
- [34_UI_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/34_UI_ARCHITECTURE.md)
