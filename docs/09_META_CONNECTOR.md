# METAOS Master System Architecture Specification: Meta Ads Connector Architecture

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-09-META-CONNECTOR`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Meta Graph API & Marketing Integration Architecture Standard  

---

## 1. Executive Summary
This document specifies the complete architecture for the METAOS Meta Ads Connector (`@metaos/connector-meta`). Operating on Meta Graph API `v20.0`, the connector provides robust bi-directional integration across Campaigns, Ad Sets, Ads, Ad Creatives, Custom Audiences, Pixels, Conversions API (CAPI), and Marketing Insights. It incorporates strict AI safety guardrails, human-in-the-loop approval thresholds for ad set budget modifications, rate limit mitigation, and idempotent webhook processing.

---

## 2. Meta Ads Domain Model & Entity Coverage

```mermaid
graph TD
    subgraph Business Manager & Account Hierarchy
        BM[Business Manager Account]
        AdAccount[Meta Ad Account - act_XXXXX]
        Pixel[Meta Pixel / Dataset]
    end

    subgraph Campaign Structure
        Campaign[Campaign - Objective, Daily/Lifetime Budget]
        AdSet[Ad Set - Targeting, Bidding, Placement, Schedule]
        Ad[Ad - Creative Reference, Tracking Specs, Status]
        Creative[Ad Creative - Image/Video, Copy, CTA, Link]
    end

    subgraph Insights & Conversions
        Insights[Insights Metrics - Spend, ROAS, CPA, CTR, CPM]
        CAPI[Conversions API - Server-side Events]
        Audience[Custom / Lookalike Audiences]
    end

    BM --> AdAccount
    AdAccount --> Pixel
    AdAccount --> Campaign
    Campaign --> AdSet
    AdSet --> Ad
    Ad --> Creative
    AdAccount --> Insights
    AdAccount --> CAPI
    AdAccount --> Audience
```

---

## 3. Supported Domain Objects & Scope Matrix

| Meta Domain Object | Read Sync Capability | Write Mutation Capability | Safety Guardrail Level |
| :--- | :--- | :--- | :--- |
| **Campaigns** | Full Historical & Delta | Status Change, Budget Scaling | Level 2 (Human Confirmation > $250) |
| **Ad Sets** | Full Historical & Delta | Budget Adjustments, Targeting Update | Level 2 (Human Confirmation > 25% change) |
| **Ads** | Real-time & Delta | Pause, Activate, Rename | Level 1 (Automated with Log) |
| **Ad Creatives** | Full Metadata & Media URL | Create Copy Variants, Thumbnail Assign | Level 1 (Automated Copy Generation) |
| **Custom Audiences** | Read Segment Sizes | Create Lookalike & Retargeting Sets | Level 2 (Human Approval Required) |
| **Insights** | 15-min Sliding Window | Read-Only | N/A |
| **Conversions API** | Server-side Log | Push Server Events (`Purchase`, `Lead`) | Level 0 (Automated Ingestion Pipeline) |

---

## 4. AI Safety & Mutation Boundary Protocol

To protect media buyers from unintended ad account disruption, Meta Connector mutations enforce a 3-tier execution model:

```mermaid
graph TD
    UserPrompt[User Prompt / Agent Suggestion] --> AgentPlan[Proposed Ad Mutation Payload]
    AgentPlan --> SafetyCheck{Safety Interceptor Check}
    
    SafetyCheck -- "Low Risk (Pause ad, rename)" --> AutoExec[Level 1: Execute Instantly & Log]
    SafetyCheck -- "High Risk (> $250 budget change)" --> Modal[Level 2: Render Interactive UI Approval Card]
    SafetyCheck -- "Forbidden (Delete campaign, clear Pixel)" --> Block[Level 3: Block Execution & Alert Admin]

    Modal -- "User Approves" --> AutoExec
    Modal -- "User Rejects" --> Abort[Abort Action & Record Audit Log]
```

---

## 5. Meta API Rate Limit & Webhook Ingestion Model

1. **Header Inspection**: Every API response inspects `X-Ad-Account-Usage` (`acc_id_util_pct`). If account utilization exceeds 80%, background insights syncs throttle back dynamically.
2. **Webhook Subscriptions**: Ingests real-time Webhook topics (`ad_account.campaigns`, `ad_account.adsets`, `ad_account.ads`). Webhook signatures (`X-Hub-Signature-256`) are verified against the app secret before Redis deduplication.

---

## 6. References to Related Documents
- [08_CONNECTOR_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/08_CONNECTOR_ENGINE.md)
- [10_SHOPIFY_CONNECTOR.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/10_SHOPIFY_CONNECTOR.md)
- [12_SYNCHRONIZATION_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/12_SYNCHRONIZATION_ENGINE.md)
