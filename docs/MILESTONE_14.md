# METAOS Engineering Milestone Contract: Milestone 14

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Milestone ID**: `MILESTONE_14`  
**Milestone Title**: Chat Workspace UI & Dynamic Widget System  
**Contract Status**: Baseline Approved Implementation Contract  
**Estimated Complexity**: 8 / 10  

---

## 1. Executive Summary
Milestone 14 delivers the Chat Workspace UI (`apps/web/app/(dashboard)/workspace`), SSE streaming handlers, and Dynamic Generative Widget System (`@metaos/dynamic-widgets`). It builds the real-time AI canvas, inline mention pill badges (`@product`, `#campaign`), and interactive cards (`AD_FATIGUE_CARD`, `BUDGET_ADJUSTER_CARD`, `HITL_APPROVAL_CARD`).

---

## 2. Implementation Scope & Deliverables
- Next.js App Router workspace layout (`apps/web/app/(dashboard)/workspace`).
- SSE stream consumer receiving `text_delta` and `widget_frame` event payloads.
- Dynamic Widget Registry rendering interactive React cards with embedded action handlers.

---

## 3. Required Architecture References
- [07_FRONTEND_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/07_FRONTEND_ARCHITECTURE.md)
- [29_CHAT_SYSTEM_AND_WORKSPACE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/29_CHAT_SYSTEM_AND_WORKSPACE.md)
- [34_UI_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/34_UI_ARCHITECTURE.md)
- [36_COMPONENT_LIBRARY.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/36_COMPONENT_LIBRARY.md)

---

## 4. Acceptance Criteria & Definition of Done
1. Workspace UI streams LLM tokens smoothly with TTFT < 600ms.
2. Dynamic widget frames render interactive cards (e.g. Budget Slider) inline within the chat stream.

---

## 5. References to Related Documents
- [MILESTONE_13.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/MILESTONE_13.md)
- [29_CHAT_SYSTEM_AND_WORKSPACE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/29_CHAT_SYSTEM_AND_WORKSPACE.md)
