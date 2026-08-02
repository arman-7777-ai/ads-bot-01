# METAOS Master System Architecture Specification: Enterprise Design System

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-35-DESIGN-SYSTEM`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Enterprise Design Language, Tokens & Motion Architecture Standard  

---

## 1. Executive Summary
The METAOS Design System (`@metaos/ui-design-system`) defines the visual language, typography, color tokens, elevation rules, glassmorphism surface principles, micro-animations, loading states, and dark mode architecture for the platform. Designed to evoke high-performance professional tools (Linear, Cursor, Raycast, Apple Pro Apps), the design system prioritizes visual clarity, high-density data scannability, sub-16ms micro-interactions, and dark-mode aesthetic excellence.

---

## 2. Design Tokens & Visual Language Blueprint

```
packages/ui-design-system/
├── tokens/
│   ├── colors.ts                 # HSL Dark Mode & Light Mode Palette Tokens
│   ├── typography.ts             # Font Sizes, Weights, Line Heights (Inter / Outfit)
│   ├── spacing.ts                # 4px Baseline Grid Tokens (1 = 4px, 2 = 8px...)
│   ├── elevation.ts              # Box Shadows & Layer Depth Tokens
│   └── motion.ts                 # Spring Animation & Easing Curves (Framer Motion)
```

---

## 3. Core Design Language Specifications

### 3.1 Color Palette Tokens (Sleek Dark Mode First)
- **Background Primary**: `hsl(224, 25%, 6%)` — Obsidian Dark.
- **Surface Elevation 1 (Card Background)**: `hsl(222, 20%, 10%)` with `backdrop-filter: blur(12px)` glassmorphism.
- **Accent Emerald (Profit & Success)**: `hsl(155, 75%, 48%)` — High-contrast metrics indicator.
- **Accent Amber (Warning & Guardrail Approval)**: `hsl(38, 92%, 50%)` — HITL Modal highlight.
- **Accent Rose (Ad Fatigue & Error)**: `hsl(348, 86%, 61%)` — Critical alert pill.

### 3.2 Typography Tokens
- **Primary Font Family**: `Inter, system-ui, -apple-system, sans-serif`.
- **Monospace Font Family (Entity Tokens & SKUs)**: `JetBrains Mono, Fira Code, monospace`.
- **Display Font (Headings & Metrics)**: `Outfit, Inter, sans-serif`.

### 3.3 Motion & Animation Principles (Framer Motion)
- **Micro-interactions**: Sub-16ms layout transitions using spring physics (`type: "spring", stiffness: 400, damping: 30`).
- **Streaming State Shimmer**: Animated pulse shimmer indicating active LLM token streaming.

---

## 4. References to Related Documents
- [34_UI_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/34_UI_ARCHITECTURE.md)
- [36_COMPONENT_LIBRARY.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/36_COMPONENT_LIBRARY.md)
