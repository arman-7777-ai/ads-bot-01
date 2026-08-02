# METAOS Master System Architecture Specification: Frontend Architecture

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-07-FRONTEND`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Frontend Workspace & UI Architecture Standard  

---

## 1. Executive Summary
This document establishes the comprehensive Frontend Architecture for METAOS. Built on Next.js 14 App Router, React Server Components (RSC), Tailwind CSS, Framer Motion, and SSE streaming handlers, the frontend delivers a high-performance, real-time AI workspace. The architecture features an inline entity mention engine (`@product`, `#campaign`, `/command`), dynamic generative widgets, a global command palette (`Cmd+K`), responsive media buyer analytics scorecards, and multi-tenant workspace routing.

---

## 2. Route & Layout Architecture

```mermaid
graph TD
    AppRoot[App Router: apps/web/app] --> AuthGroup[(auth) - Login / Signup / Org Switch]
    AppRoot --> DashGroup[(dashboard) - Core Application Workspace]

    DashGroup --> WorkspacePage[workspace/ - Interactive AI Chat Canvas]
    DashGroup --> AnalyticsPage[analytics/ - ROAS & Contribution Margin Views]
    DashGroup --> CampaignsPage[campaigns/ - Ad Manager & Pipeline View]
    DashGroup --> ProductsPage[products/ - Product Catalog & LTV Matrix]
    DashGroup --> SettingsPage[settings/ - Shopify & Meta OAuth Connections]

    DashGroup --> RootLayout[Root Dashboard Layout - Navigation & Command Bar]
    RootLayout --> MentionProvider[Mention Engine Context Provider]
    RootLayout --> WidgetProvider[Dynamic Widget Registry Provider]
```

---

## 3. Core Component Hierarchy & Boundaries

### 3.1 Server Components vs Client Components
- **React Server Components (RSC)**: Used for layout frames, initial static data fetching (Store metadata, active campaign lists), and SEO metadata.
- **Client Components (`'use client'`)**: Reserved strictly for interactive UI sub-trees requiring local DOM state:
  - Streaming chat input and message stream (`StreamingChatCanvas`).
  - Inline mention dropdown parser (`MentionInputParser`).
  - Dynamic generative widgets (`AdFatigueCard`, `BudgetAdjusterSliderCard`).
  - Command palette modal (`GlobalCommandPalette`).

---

## 4. Mention Engine & Command Palette Architecture

```mermaid
sequenceDiagram
    autonumber
    actor User as Media Buyer
    participant Input as MentionInputParser
    participant State as Local Mention State
    participant Resolver as API Mention Resolver
    participant Render as Rich Text Canvas

    User->>Input: Types "@sho"
    Input->>State: Trigger `@` token query ("sho")
    Input->>Resolver: GET /api/v1/search/mentions?q=sho
    Resolver-->>State: Return Product Suggestions (e.g. "Running Shoes")
    State-->>Input: Render Dropdown Options
    User->>Input: Selects "Running Shoes"
    Input->>Render: Insert Inline Token `@product:sku_8841`
    Render-->>User: Display Highlighted Interactive Entity Pill
```

1. **Mention Engine Parser**: Parses input strings in real-time. Detects `@` (Products/SKUs), `#` (Campaigns/Ad Sets), and `/` (Workflows/Commands).
2. **Command Palette (`Cmd+K`)**: Modal keyboard navigation allowing instant execution of system tools, workspace navigation, and workflow creation.

---

## 5. Dynamic Generative Widget System

Rather than returning plain markdown text, METAOS streams dynamic UI widget definitions alongside AI responses.

### 5.1 Widget Schema & Rendering Pipeline
- **Transport**: JSON frame embedded in SSE stream (`widget_render` event).
- **Registry**: `DynamicWidgetRegistry` maps `widget_type` strings to React components.

```typescript
// Shared Component Contract (packages/dynamic-widgets)
export interface BaseWidgetProps<T> {
  widgetId: string;
  tenantId: string;
  payload: T;
  onExecuteAction?: (actionKey: string, params: Record<string, unknown>) => void;
}
```

### 5.2 Core Workspace Widgets
- **`AD_FATIGUE_CARD`**: Heatmap displaying CTR degradation and visual copy fatigue score.
- **`BUDGET_ADJUSTER_CARD`**: Interactive slider allowing single-click budget increases subject to human-in-the-loop safety verification.
- **`CREATIVE_VARIANT_MATRIX_CARD`**: Comparison table displaying image vs video ad variant performance metrics.

---

## 6. Performance, State & Theme Strategy

1. **State Management**:
   - Local state: React `useState` / `useReducer` for transient user input and modal toggles.
   - Global UI state: `zustand` for active workspace selection, mention query cache, and theme settings.
   - Server state: `@tanstack/react-query` for cached data fetching and optimistic UI mutations.
2. **Performance Budget**: Initial JavaScript bundle size < 120KB gzipped; First Contentful Paint (FCP) < 0.8s; Cumulative Layout Shift (CLS) = 0.
3. **Accessibility (a11y)**: WAI-ARIA compliant keyboard navigation for command palette, screen-reader accessible data tables, and high-contrast color tokens.

---

## 7. References to Related Documents
- [02_SYSTEM_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/02_SYSTEM_ARCHITECTURE.md)
- [04_FOLDER_STRUCTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/04_FOLDER_STRUCTURE.md)
- [06_BACKEND_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/06_BACKEND_ARCHITECTURE.md)
