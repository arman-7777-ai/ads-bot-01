# Creative OS — Autonomous Creative Director

**Document ID**: `docs/creative-os/05_CREATIVE_DIRECTOR.md`  
**Classification**: Agent & Reasoning Specification  
**Status**: Approved Official Blueprint  

---

## 1. Creative Director Agent Overview

The **Autonomous Creative Director** (`CreativeDirectorAgent`) is the master reasoning supervisor of Creative OS. It consumes research data from the Enterprise Research Engine and project context from `@metaos/context-engine` to formulate the strategic creative blueprint.

The Creative Director operates via two authoritative domain contracts:
1. **`ICreativeIntent`**: High-level marketing and psychological brief.
2. **`ICreativeDNA`**: Granular visual, audio, and pacing structural blueprint.

---

## 2. Creative Intent Specification (`ICreativeIntent`)

Before any storyboard or editing asset is generated, the Creative Director produces a deterministic `ICreativeIntent` record:

```typescript
export type AwarenessLevel = 'UNAWARE' | 'PROBLEM_AWARE' | 'SOLUTION_AWARE' | 'PRODUCT_AWARE' | 'MOST_AWARE';
export type StorytellingStyle = 'PROBLEM_SOLUTION' | 'US_VS_THEM' | 'UGC_REVIEW' | 'UNBOXING' | 'FOUNDER_STORY' | 'BEFORE_AFTER';
export type PacingStyle = 'HYPER_FAST' | 'DYNAMIC_BALANCED' | 'CINEMATIC_SLOW' | 'RYTHMIC_BEAT_SYNC';

export interface ICreativeIntent {
  intentId: string;
  projectId: string;
  tenantId: string;
  productCategory: string;
  targetAudience: {
    personaName: string;
    demographics: Record<string, unknown>;
    corePainPoints: string[];
    desires: string[];
  };
  awarenessLevel: AwarenessLevel;
  marketingObjective: 'TOFU_COLD_ACQUISITION' | 'MOFU_CONSIDERATION' | 'BOFU_RETARGETING';
  emotionalAngle: 'FOMO' | 'CURIOSITY' | 'EMPOWERMENT' | 'RELIEF' | 'STATUS_ELEVATION';
  targetPlatform: 'META_REELS' | 'META_FEED' | 'TIKTOK' | 'YOUTUBE_SHORTS';
  desiredPacing: PacingStyle;
  storytellingStyle: StorytellingStyle;
  offerPositioning: string;
  creativeFormat: 'VIDEO_UGC' | 'MOTION_GRAPHICS' | 'HYBRID_PRODUCT_HIGHLIGHT';
  editingStyle: string;
  hookStrategy: {
    taxonomy: 'CURIOSITY_GAP' | 'PATTERN_INTERRUPT' | 'PROBLEM_STATEMENT' | 'TRANSFORMED_STATE';
    scriptConcept: string;
    visualAction: string;
  };
  ctaStrategy: {
    ctaText: string;
    placementTimestamp: number;
    visualStickerStyle: string;
  };
  createdAt: Date;
}
```

---

## 3. Creative DNA Specification (`ICreativeDNA`)

The Creative Director binds the intent to a reusable, evolving aesthetic blueprint called **Creative DNA**:

```typescript
export interface ICreativeDNA {
  dnaId: string;
  tenantId: string;
  dnaName: string;
  version: number;
  hookType: string;
  storyStructure: StorytellingStyle;
  visualPacing: PacingStyle;
  transitionStyle: 'HARD_CUT' | 'WHIP_PAN' | 'ZOOM_IN' | 'MATCH_CUT' | 'GLITCH';
  captionStyle: {
    fontFamily: string;
    fontSize: number;
    highlightColor: string;
    textCase: 'UPPERCASE' | 'TITLECASE';
    animation: 'KARAOKE' | 'POP_IN' | 'SLIDE_UP';
  };
  audioMood: 'ENERGETIC_TRAP' | 'LOFI_CHILL' | 'UPBEAT_POP' | 'SUSPENSEFUL' | 'EMOTIONAL_PIANO';
  colorGrading: 'VIBRANT_WARM' | 'CINEMATIC_COOL' | 'HIGH_CONTRAST_NEON' | 'NATURAL_PASTEL';
  typography: {
    primaryFont: string;
    secondaryFont: string;
    weight: string;
  };
  cameraMovement: 'HANDHELD_DYNAMIC' | 'SMOOTH_GIMBAL' | 'STATIC_MACRO' | 'ZOOM_PUNCH';
  editingRhythm: {
    cutsPerTenSeconds: number;
    beatSyncTightness: number; // 0.0 to 1.0
  };
  productFraming: 'CLOSE_UP_TEXTURE' | 'IN_USE_DEMO' | 'FLAT_LAY_SHOWCASE';
  ctaStyle: string;
  fitnessScore: number; // Evolved continuously based on ROAS & CTR feedback
  metadata: Record<string, unknown>;
}
```

---

## 4. Frame-by-Frame Editing Blueprint Generation

Using the `ICreativeIntent` and `ICreativeDNA`, the Creative Director synthesizes a detailed shot-by-shot blueprint:
- **0.0s – 3.0s (Hook Shot)**: High-impact pattern interrupt visual action, curiosity script voiceover, bold karaoke text overlay.
- **3.0s – 7.0s (Problem / Agitation Shot)**: Pain point demonstration, fast cut pacing, agitated music stem.
- **7.0s – 12.0s (Solution / Product Demonstration Shot)**: Texture close-up, feature callout stickers, upbeat audio transition.
- **12.0s – 15.0s (Social Proof / CTA Shot)**: Star rating animation, clear offer callout, high-contrast CTA button sticker.
