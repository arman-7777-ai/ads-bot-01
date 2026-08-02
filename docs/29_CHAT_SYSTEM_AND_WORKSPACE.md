# METAOS Master System Architecture Specification: Conversational Workspace & Chat Architecture

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-29-CHAT-WORKSPACE`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Workspace UI & Streaming Chat System Architecture Standard  

---

## 1. Executive Summary
The Chat System & Workspace (`apps/web/app/(dashboard)/workspace`) provides the primary user interface for METAOS. Moving beyond static chat interfaces, it combines real-time Server-Sent Events (SSE) token streaming, inline interactive entity pills (`@product`, `#campaign`), generative data widgets, slash-command execution, and side-by-side analytical scorecards into an enterprise workspace.

---

## 2. Workspace Client-Server Streaming Topology

```mermaid
graph TD
    subgraph Client Browser Canvas
        ChatInput[Mention Input & Command Bar]
        MessageList[Streaming Message History List]
        WidgetContainer[Dynamic Widget Generative Area]
    end

    subgraph Server Gateway & Transport
        SSEHandler[Next.js SSE Stream Handler /api/v1/chat]
        AgentEngine[Supervisor & Multi-Agent Framework]
    end

    ChatInput --> SSEHandler
    SSEHandler --> AgentEngine
    AgentEngine -- "Text Token Delta Event" --> MessageList
    AgentEngine -- "Widget Render Payload Event" --> WidgetContainer
```

---

## 3. Real-Time Event Frame Specification

Communication over the SSE stream follows a strict event-driven frame contract:

```text
event: text_delta
data: {"message_id": "msg_991", "chunk": "Evaluating ROAS performance on "}

event: text_delta
data: {"message_id": "msg_991", "chunk": "#campaign:4412..."}

event: widget_frame
data: {"widget_type": "AD_FATIGUE_CARD", "payload": {"campaign_id": "4412", "fatigue_score": 78}}

event: stream_end
data: {"message_id": "msg_991", "total_tokens": 1420, "cost_usd": 0.0084}
```

---

## 4. References to Related Documents
- [07_FRONTEND_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/07_FRONTEND_ARCHITECTURE.md)
- [28_ENTITY_REFERENCE_AND_MENTION_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/28_ENTITY_REFERENCE_AND_MENTION_SYSTEM.md)
