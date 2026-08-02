# METAOS Engineering Milestone Contract: Milestone 08

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Milestone ID**: `MILESTONE_08`  
**Milestone Title**: Memory Engine & Episodic Storage  
**Contract Status**: Baseline Approved Implementation Contract  
**Estimated Complexity**: 6 / 10  

---

## 1. Executive Summary
Milestone 08 delivers the multi-tiered Memory Engine (`@metaos/memory-engine`). It implements 13 specialized memory domains (Conversation, Working, Session, Brand, Store, Campaign, Product, Customer, Knowledge, Execution, Learning, Preference, Historical Performance) with sliding-window chat buffers, background episodic summarization, and vector recall.

---

## 2. Implementation Scope & Deliverables
- Redis sliding-window chat memory store (last 20 messages).
- Background BullMQ worker executing conversation summarization when tokens exceed 4,000.
- Vectorized `episodic_memory` table in PostgreSQL for long-term semantic memory recall.

---

## 3. Required Architecture References
- [21_MEMORY_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/21_MEMORY_ENGINE.md)

---

## 4. Acceptance Criteria & Definition of Done
1. Active chat threads persist in Redis and load in < 25ms.
2. Long conversations automatically compress into episodic summary vectors stored in `episodic_memory`.

---

## 5. References to Related Documents
- [MILESTONE_07.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/MILESTONE_07.md)
- [21_MEMORY_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/21_MEMORY_ENGINE.md)
