# METAOS Master System Architecture Specification: Enterprise Component Library

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-36-COMPONENT-LIBRARY`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Component Contract, State Model & Composition Standard  

---

## 1. Executive Summary
The Component Library (`@metaos/ui-design-system/components` and `@metaos/dynamic-widgets`) defines the reusable UI component architecture for METAOS. Designed for high composition and strict type safety, every component specifies explicit input props, output event handlers, local state models, keyboard navigation bindings, and accessibility contracts.

---

## 2. Component Inventory & Classification Topology

```mermaid
graph TD
    subgraph Base UI Primitives [packages/ui-design-system]
        Button[Button Primitive]
        Badge[Badge / Pill Component]
        Modal[Modal Dialog Shell]
        Drawer[Inspector Drawer Shell]
        DataTable[High-Performance Data Table]
    end

    subgraph Specialized Workspace Components
        MentionPicker[Mention Picker Dropdown]
        CommandMenu[Command Palette Menu Overlay]
        StreamingCanvas[Streaming Chat Message Canvas]
    end

    subgraph Dynamic Generative Widgets [packages/dynamic-widgets]
        AdFatigueCard[Ad Fatigue Heatmap Card]
        BudgetSliderCard[Interactive Budget Adjuster Card]
        CreativeMatrixCard[Creative Variant Matrix Card]
        HITLApprovalCard[HITL Safety Approval Card]
    end

    MentionPicker --> Badge
    StreamingCanvas --> Dynamic Generative Widgets
    HITLApprovalCard --> Modal
```

---

## 3. Core Component Specifications & Contracts

### 3.1 `HITLApprovalCard` (Safety Approval Component)
- **Input Props**: `approvalId: string`, `tenantId: string`, `proposedAction: string`, `riskLevel: "MEDIUM" | "HIGH"`, `financialImpactUsd: number`.
- **Output Handlers**: `onApprove(approvalId: string)`, `onReject(approvalId: string, reason: string)`.
- **State Model**: Ephemeral countdown timer (60s execution lock); transitions to `APPROVED` or `REJECTED`.

### 3.2 `MentionPicker` (Inline Entity Selector)
- **Input Props**: `queryText: string`, `triggerChar: "@" | "#" | "/"`, `onSelectEntity: (entity: EntityToken) => void`.
- **Keyboard Navigation**: `ArrowUp` / `ArrowDown` for option highlight, `Enter` or `Tab` for selection, `Esc` to dismiss.

---

## 4. References to Related Documents
- [34_UI_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/34_UI_ARCHITECTURE.md)
- [35_DESIGN_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/35_DESIGN_SYSTEM.md)
