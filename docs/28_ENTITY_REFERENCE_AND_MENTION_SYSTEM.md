# METAOS Master System Architecture Specification: Entity Reference & Mention System

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-28-MENTION-SYSTEM`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Mention Parsing & Interactive Tagging Architecture Standard  

---

## 1. Executive Summary
The Entity Reference & Mention System (`@metaos/mention-engine`) provides real-time entity tag parsing, token resolution, and dynamic UI component binding for METAOS. It parses special token triggers inline within workspace text streams: `@` for Shopify products/SKUs, `#` for Meta Ads campaigns/ad sets, and `/` for system workflows and commands.

---

## 2. Token Syntax & Parsing Protocol

```mermaid
graph TD
    UserRawInput[Input String: "Check ROAS on #campaign:4412 for @product:SKU-881"] --> MentionParser[Mention Regex Tokenizer]
    
    MentionParser -- "#campaign:4412" --> MetaResolver[Meta Campaign Entity Resolver]
    MentionParser -- "@product:SKU-881" --> ShopifyResolver[Shopify Product Entity Resolver]

    MetaResolver --> EntityPill1[Interactive Campaign Pill Badge]
    ShopifyResolver --> EntityPill2[Interactive Product Pill Badge]

    EntityPill1 --> UIState[Workspace State Context Provider]
    EntityPill2 --> UIState
```

---

## 3. Supported Mention Triggers & Schemas

| Trigger Prefix | Token Target | Resolved Entity Data | Interactive UI Component |
| :--- | :--- | :--- | :--- |
| `@` | Shopify Products & SKUs | Title, Price, COGS, Stock Count, Product Image | `@product` Pill Badge + Quick Details Modal |
| `#` | Meta Campaigns / Ad Sets | Campaign Name, Objective, Daily Budget, ROAS | `#campaign` Pill Badge + Metrics Scorecard Card |
| `/` | System Workflows / Commands | Workflow ID, Node Parameters, State Machine | `/command` Execution Pill Badge |

---

## 4. References to Related Documents
- [07_FRONTEND_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/07_FRONTEND_ARCHITECTURE.md)
- [25_PRODUCT_AND_CAMPAIGN_CONTEXT_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/25_PRODUCT_AND_CAMPAIGN_CONTEXT_ENGINE.md)
- [29_CHAT_SYSTEM_AND_WORKSPACE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/29_CHAT_SYSTEM_AND_WORKSPACE.md)
