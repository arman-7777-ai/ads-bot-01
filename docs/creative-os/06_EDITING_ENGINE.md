# Creative OS — Professional Video Editing Engine

**Document ID**: `docs/creative-os/06_EDITING_ENGINE.md`  
**Classification**: Rendering & Asset Processing Specification  
**Status**: Approved Official Blueprint  

---

## 1. Editing Engine Overview

The **Professional Video Editing Engine** (`RenderPipelineService`) translates creative blueprints, product media, raw user clips, voiceover audio, and music tracks into polished MP4 ad creatives. 

Rather than relying on monolithic video rendering scripts, the engine manages video state as a fine-grained, node-level **Asset Graph (DAG)**. Every asset, scene, voiceover track, text caption, transition, and color effect is an independently versioned node.

---

## 2. Stateful Asset Graph DAG Schema

```typescript
export type AssetNodeKind =
  | 'PRODUCT'
  | 'SCENE'
  | 'HOOK'
  | 'VOICEOVER'
  | 'CAPTION'
  | 'MUSIC'
  | 'BROLL'
  | 'ANIMATION'
  | 'TRANSITION'
  | 'EFFECT'
  | 'EXPORT';

export interface IAssetGraphNode {
  id: string;
  graphId: string;
  kind: AssetNodeKind;
  name: string;
  version: number;
  hash: string; // SHA-256 hash of node parameters & inputs for cache keying
  params: {
    startTimeMs?: number;
    durationMs?: number;
    assetUrl?: string;
    textScript?: string;
    transform?: Record<string, unknown>;
    styleProps?: Record<string, unknown>;
  };
  inputs: string[]; // Parent node IDs
  outputs: string[]; // Child node IDs
  isDirty: boolean;
  renderCacheUrl?: string;
}

export interface IAssetGraph {
  graphId: string;
  projectId: string;
  revision: number;
  rootNodeId: string;
  exportNodeId: string;
  nodes: Map<string, IAssetGraphNode>;
  updatedAt: Date;
}
```

---

## 3. Core Editing Mechanics

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                     EDITING ENGINE PIPELINE                                      │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                  │
│  ┌──────────────────────┐     ┌──────────────────────┐     ┌──────────────────────┐              │
│  │ 1. Clip Trimming &   │ ──► │ 2. Beat-Synced       │ ──► │ 3. Dynamic Karaoke   │              │
│  │    Framing (9:16)    │     │    Visual Pacing     │     │    Subtitle Burn-In  │              │
│  └──────────────────────┘     └──────────────────────┘     └──────────────────────┘              │
│                                                                        │                         │
│                                                                        ▼                         │
│  ┌──────────────────────┐     ┌──────────────────────┐     ┌──────────────────────┐              │
│  │ 6. Output Export     │ ◄── │ 5. Color Grading &   │ ◄── │ 4. Transition & FX   │              │
│  │    (1080x1920 MP4)   │     │    Audio Normalizer  │     │    Sticker Compositor│              │
│  └──────────────────────┘     └──────────────────────┘     └──────────────────────┘              │
│                                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

1. **Clip Trimming & Framing**: Converts raw media into 9:16 vertical aspect ratio (1080x1920). Applies intelligent face/product auto-framing using vision models.
2. **Beat-Synced Visual Pacing**: Analyzes background audio tracks for BPM and energy spikes using `IVisionProviderAdapter` and audio frequency detectors. Aligns video cuts precisely to music beats.
3. **Dynamic Karaoke Subtitle Burn-In**: Uses Whisper word-level timestamping (`ITranscriptionProviderAdapter`) to generate animated karaoke captions (highlighting active words in real time with high-visibility fonts).
4. **Transition & FX Compositor**: Applies contextual transitions (Whip Pan, Zoom Punch, Match Cut, Glitch) and renders dynamic CTA stickers ("Shop Now", "50% Off Today").
5. **Color Grading & Audio Normalization**: Applies target LUT color filters (`VIBRANT_WARM`, `CINEMATIC_COOL`) and normalizes audio tracks to target loudness (-14 LUFS).

---

## 4. Conversational Incremental Graph Mutations

When a user requests a conversational edit (*"replace the music track with an upbeat lofi song"*):
1. **`AssetGraphMutatorAgent`** identifies target music node `node_music_01`.
2. Updates `node_music_01` params and recomputes its SHA-256 hash.
3. Marks downstream `node_export` as `isDirty = true`.
4. **Differential Renderer** re-renders **only** the audio mixing branch and composites with cached video frames in **< 3 seconds**.

---

## 5. Substantially Different 15-Variant Generation Matrix

Variants are never random permutations. The engine uses a structured exploration matrix:

```typescript
export interface ICreativeVariantStrategy {
  variantId: string;
  projectId: string;
  explorationHypothesis: string;
  assignedHookTaxonomy: string;
  assignedPacingStyle: PacingStyle;
  assignedEmotionalAngle: string;
  assignedAudioMood: string;
  assignedCTAStyle: string;
}
```

By systematically varying 3 Hooks x 3 Visual Pacing Styles x 2 Audio Moods x 2 Copy Angles, the engine outputs **15 completely distinct ad creatives**, ensuring maximum A/B testing diversity across Meta Ad Sets.
