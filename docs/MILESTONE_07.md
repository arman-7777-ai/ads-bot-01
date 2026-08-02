# METAOS Engineering Milestone Contract: Milestone 07

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Milestone ID**: `MILESTONE_07`  
**Milestone Title**: Context System, Product & Campaign Engine, Mention System  
**Contract Status**: Baseline Approved Implementation Contract  
**Estimated Complexity**: 6 / 10  

---

## 1. Executive Summary
Milestone 07 delivers the Context System (`@metaos/context-engine`) and Mention Engine (`@metaos/mention-engine`). It implements real-time token resolution for inline mentions (`@product:[sku]`, `#campaign:[id]`, `/command:[name]`), token budgeting algorithms (16k token ceiling), priority-based context pruning, and cross-domain payload synthesis.

---

## 2. Implementation Scope & Deliverables
- Regex token parser in `@metaos/mention-engine`.
- Entity resolvers returning cross-channel snapshots (Shopify COGS/stock + Meta ROAS/CPA).
- Context Assembler enforcing token allocation ceilings and priority truncation.

---

## 3. Required Architecture References
- [24_CONTEXT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/24_CONTEXT_SYSTEM.md)
- [25_PRODUCT_AND_CAMPAIGN_CONTEXT_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/25_PRODUCT_AND_CAMPAIGN_CONTEXT_ENGINE.md)
- [28_ENTITY_REFERENCE_AND_MENTION_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/28_ENTITY_REFERENCE_AND_MENTION_SYSTEM.md)

---

## 4. Acceptance Criteria & Definition of Done
1. Mention parser identifies `@product:SKU-8812` and fetches price, COGS, inventory, and Meta ROAS within 100ms.
2. Context assembler truncates low-priority context items when total tokens exceed 16,000.

---

## 5. References to Related Documents
- [MILESTONE_06.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/MILESTONE_06.md)
- [24_CONTEXT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/24_CONTEXT_SYSTEM.md)
