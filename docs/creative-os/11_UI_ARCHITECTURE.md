# Creative OS — UI Architecture & Design System

**Document ID**: `docs/creative-os/11_UI_ARCHITECTURE.md`  
**Classification**: Frontend UI/UX Architecture Specification  
**Status**: Approved Official Blueprint  

---

## 1. Creative Studio Visual Language

When the user switches to **Creative OS Mode**, the interface dynamically transforms into a dark, motion-rich, glassmorphic Creative Studio workspace inspired by Apple and Linear:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                 CREATIVE OS STUDIO WORKSPACE                                     │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│ [Logo] [OperatingModeSwitcher: METAOS ⇄ Creative OS]              [Tenant Select] [User Avatar] │
├──────────────────────────┬───────────────────────────────────────────┬───────────────────────────┤
│ CREATIVE OS NAV          │ CANVAS / ASSET GRAPH EDITOR               │ CONVERSATIONAL SIDECAR    │
│                          │                                           │                           │
│ • 📁 Projects            │  ┌─────────────────────────────────────┐  │  ✨ Creative Assistant    │
│ • 🔍 Research            │  │                                     │  │                           │
│ • 🎞️ Assets               │  │       Interactive Video Preview     │  │  "Replace the music with  │
│ • 🧠 Creative Memory     │  │         (1080x1920 9:16 Canvas)     │  │   an upbeat track and    │
│ • 🎨 Templates           │  │                                     │  │   make cuts faster."     │
│ • 📤 Exports             │  └─────────────────────────────────────┘  │                           │
│ • 🚀 Publishing          │  ┌─────────────────────────────────────┐  │  ┌─────────────────────┐  │
│ • ⚙️ Settings             │  │ Asset Graph Timeline DAG View       │  │  │ Apply Edit (2.4s) │  │
│                          │  │ [Hook] ─► [Scene 1] ─► [CTA]        │  │  └─────────────────────┘  │
│                          │  └─────────────────────────────────────┘  │                           │
└──────────────────────────┴───────────────────────────────────────────┴───────────────────────────┘
```

---

## 2. Design System Tokens & Styling

```css
[data-mode="CREATIVE_OS"] {
  /* Color Tokens */
  --accent-primary: #00F0FF;          /* Neon Cyan */
  --accent-secondary: #3B82F6;        /* Electric Blue */
  --accent-ice: #E0F2FE;              /* Ice Blue */
  --accent-glow: rgba(0, 240, 255, 0.2);
  --accent-glow-strong: rgba(0, 240, 255, 0.4);

  /* Surfaces & Glassmorphism */
  --bg-workspace: #060913;           /* Ultra-dark midnight blue */
  --bg-card-glass: rgba(13, 20, 38, 0.65);
  --bg-frosted: rgba(10, 15, 30, 0.85);
  --border-glass: rgba(0, 240, 255, 0.15);
  --border-glass-hover: rgba(0, 240, 255, 0.35);

  /* Shadow & Glow Effects */
  --shadow-neon: 0 0 25px rgba(0, 240, 255, 0.25);
  --shadow-glass: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
}
```

---

## 3. Core UI Components

1. **`OperatingModeSwitcher`**: Interactive pill toggle bar (`METAOS` ⇄ `Creative OS`) with Framer Motion spring layout animations.
2. **`AssetGraphVisualizer`**: Interactive node-based DAG timeline view showing product media, hook scenes, voiceover audio, karaoke captions, and render output cache nodes.
3. **`VideoPreviewCanvas`**: High-frame-rate vertical (9:16) HTML5 video player with safe zone guidelines, audio waveform visualizer, and frame scrubber.
4. **`ConversationalEditSidecar`**: Slide-over chat panel for issue natural language edit commands with instant diff preview cards.
5. **`QualityScorecardModal`**: Dual-stage inspection overlay rendering Pre-Render Auditor scores and Post-Render QC metrics (LUFS audio meter, subtitle delta ms, safe zone pass/fail indicators).
6. **`CreativeDNALibrary`**: Visual matrix showing tenant Creative DNA profiles, gene attributes, and performance evolution fitness charts.
