# METAOS Master System Architecture Specification: Workspace & UI Architecture

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-34-UI-ARCHITECTURE`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Workspace-Centric User Interface Architecture Standard  

---

## 1. Executive Summary
This document establishes the UI Architecture for METAOS. Rejecting traditional static dashboards and generic CRUD tables, METAOS is structured around 8 specialized operational workspaces (Chat Workspace, Campaign Workspace, Analytics Workspace, Knowledge Workspace, Memory Workspace, Creative Workspace, Research Workspace, Settings Workspace) supported by a global Notification Center, Approval Center, Command Palette, and Inspector Panel.

---

## 2. Workspace Navigation Topology

```mermaid
graph TD
    AppShell[METAOS Global Application Shell] --> GlobalHeader[Global Header & Command Palette Cmd+K]
    AppShell --> WorkspaceNav[Vertical Workspace Navigation Bar]
    AppShell --> ActiveWorkspace[Active Operational Workspace Canvas]
    AppShell --> InspectorPanel[Collapsible Right Inspector Drawer]

    WorkspaceNav --> WS1[1. Chat Workspace - Streaming AI Canvas]
    WorkspaceNav --> WS2[2. Campaign Workspace - Pipeline Matrix]
    WorkspaceNav --> WS3[3. Analytics Workspace - ROAS & Net Margin]
    WorkspaceNav --> WS4[4. Knowledge Workspace - Brand SOP RAG]
    WorkspaceNav --> WS5[5. Memory Workspace - 13-Domain Inspection]
    WorkspaceNav --> WS6[6. Creative Workspace - Multimodal Ad OCR]
    WorkspaceNav --> WS7[7. Research Workspace - Landing Page Audits]
    WorkspaceNav --> WS8[8. Settings Workspace - Connections & Auth]
```

---

## 3. Operational Workspace Specifications

### 3.1 Chat Workspace (`workspace/`)
- **Purpose**: Conversational operational canvas for natural language query execution, multi-agent reasoning, and dynamic generative widget rendering.
- **Context**: Binds active conversation thread, tagged entities (`@product`, `#campaign`), and active token budgets.

### 3.2 Campaign Workspace (`campaigns/`)
- **Purpose**: Structured 15-stage campaign pipeline builder, creative variant matrix reviewer, and ad status management.
- **Context**: Connected Meta Ad Accounts, Pixels, and Campaign draft states.

### 3.3 Analytics Workspace (`analytics/`)
- **Purpose**: High-density decision support system featuring blended ROAS, contribution margin scorecards, CPA trends, and attribution comparisons.
- **Context**: Real-time Shopify sales data merged with Meta Ads spend metrics.

### 3.4 Approval Center (`/approvals`)
- **Purpose**: Centralized queue for human-in-the-loop (HITL) approval cards (e.g. ad budget scaling > $250, low-stock ad set pauses).
- **Context**: Pending workflow state machine nodes awaiting admin authorization.

---

## 4. State Persistence & Streaming Behavior
Workspace states persist across user navigation using URL query parameters (`?workspace=analytics&entity=sku_8812`) combined with local `zustand` stores. SSE streaming canvases maintain active background event connections even when navigating between workspaces.

---

## 5. References to Related Documents
- [07_FRONTEND_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/07_FRONTEND_ARCHITECTURE.md)
- [33_COMMAND_PALETTE_AND_SEARCH_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/33_COMMAND_PALETTE_AND_SEARCH_SYSTEM.md)
- [35_DESIGN_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/35_DESIGN_SYSTEM.md)
