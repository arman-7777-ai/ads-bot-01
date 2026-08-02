# METAOS Master System Architecture Specification: Command Palette & Global Search

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-33-COMMAND-SEARCH`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Command Execution Bar, Mention Engine & Hybrid Search Standard  

---

## 1. Executive Summary
The Command Palette & Global Search System (`@metaos/mention-engine/search`) provides a universal, keyboard-first navigation and execution bar for METAOS (accessible via `Cmd+K` or `/`). Inspired by Raycast, Linear, and Cursor, the system unites instant fuzzy navigation across workspaces, entity mention resolution (`@products`, `#campaigns`), semantic document search, workflow execution triggers, and platform connector actions.

---

## 2. Command Palette Architecture & Keybindings

```mermaid
graph TD
    UserKey[Keybinding: Cmd+K / Slash key /] --> PaletteModal[Command Palette Overlay Component]
    PaletteModal --> KeyInput[Real-time Fuzzy Search & Tokenizer Input]

    KeyInput -- "@" --> ProductSearch[Shopify Product & Variant Search]
    KeyInput -- "#" --> CampaignSearch[Meta Campaign & Ad Set Search]
    KeyInput -- "/" --> WorkflowSearch[Workflow & System Command Actions]
    KeyInput -- Plain Query --> SemanticSearch[Hybrid RAG & Vector Document Search]

    ProductSearch --> ActionList[Interactive Quick Action Menu]
    CampaignSearch --> ActionList
    WorkflowSearch --> ActionList
    SemanticSearch --> ActionList

    ActionList --> Execution[Execute Selected Command / Navigate / Insert Mention]
```

---

## 3. Supported Command Modes & Token Syntax

- **`@mention` Mode**: Query product catalogs, inventory SKUs, customer cohorts, and store assets. Inserts an interactive pill badge into the current chat canvas.
- **`#entity` Mode**: Query active Meta Ad Accounts, campaigns, ad sets, ads, and custom audiences.
- **`/command` Mode**: Execute actions directly (e.g. `/workflow:scale-budget`, `/audit:ad-fatigue`, `/sync:shopify`).
- **Keyboard Shortcuts**: `Cmd+K` (Open Palette), `Cmd+J` (Toggle AI Workspace), `Cmd+Shift+A` (Open Analytics Workspace), `Esc` (Close Palette).

---

## 4. References to Related Documents
- [07_FRONTEND_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/07_FRONTEND_ARCHITECTURE.md)
- [28_ENTITY_REFERENCE_AND_MENTION_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/28_ENTITY_REFERENCE_AND_MENTION_SYSTEM.md)
- [34_UI_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/34_UI_ARCHITECTURE.md)
