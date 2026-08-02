# Creative OS — Dual-Stage Quality Inspection Engine

**Document ID**: `docs/creative-os/07_QUALITY_ENGINE.md`  
**Classification**: Quality Control & Compliance Specification  
**Status**: Approved Official Blueprint  

---

## 1. Dual-Stage Quality Inspection Architecture

Creative OS enforces strict quality standards through a **Dual-Stage Inspection Engine**:

```
[Storyboard Blueprint] ──► [Stage 1: Pre-Render Auditor] ──► Low Score? ──► [Regenerate Weak Section]
                                     │
                             Approved Stage 1
                                     │
                                     ▼
[Rendered Video Asset] ──► [Stage 2: Post-Render QC]  ──► Defect Found? ──► [Auto-Repair Pipeline]
                                     │
                             Approved Stage 2
                                     │
                                     ▼
                           [Meta Ads Publisher]
```

---

## 2. Stage 1: Pre-Render Auditor (`PreRenderInspectionService`)

Before initiating video rendering, the `PreRenderAuditorAgent` evaluates the JSON storyboard blueprint:

### Inspection Checkpoints:
1. **Hook Quality & Thumbstop Score**: Evaluates whether the first 3 seconds contain a strong pattern interrupt visual and curiosity script concept.
2. **Narrative Flow & Transition Logic**: Verifies problem-solution continuity and scene duration balance.
3. **Brand Consistency**: Asserts brand color palette, font typography, and logo placement rules.
4. **Platform Compliance**: Verifies ad copy against Meta Advertising Policies via `@metaos/ai-safety` (checking forbidden claims, health promises, or policy violations).
5. **Expected Engagement & Retention**: Computes predictive thumbstop (> 35%) and 15s retention (> 15%) scores.

### Targeted Section Regeneration:
If confidence in a specific section is low (e.g. Hook score < 70/100), the auditor flags **only** the weak section for re-generation by the Creative Director, avoiding full storyboard recalculation.

---

## 3. Stage 2: Post-Render QC (`PostRenderInspectionService`)

After rendering, computer vision and audio analysis models inspect the final MP4 video asset:

### Inspection Checkpoints & Thresholds:
1. **Audio Levels & Loudness**: Verifies integrated loudness is normalized to **-14 LUFS (± 1 dB)** with zero audio clipping above -1 dBFS.
2. **Caption Timing Sync**: Asserts word-level subtitle alignment delta is **< 50ms** relative to speech audio.
3. **Safe Zone Compliance**: Verifies text overlays, logos, and CTA stickers do not overlap with platform UI overlays (Meta Reels bottom caption area: bottom 250px; right action buttons: right 120px).
4. **Crop & Aspect Ratio Verification**: Confirms exact 1080x1920 (9:16) resolution with zero pillarboxing or black bars.
5. **Frame Composition & Lighting**: Checks visual clarity, color grading saturation, and contrast balance.
6. **Subtitle Accuracy**: Cross-references audio voiceover transcription against burned-in text.
7. **Transition & Motion Smoothness**: Checks for dropped frames, visual tearing, or abrupt audio cuts.

---

## 4. Automated Repair Loop

If Post-Render QC detects repairable defects:
- **Audio Out-of-Bounds**: Automatically routes to FFmpeg audio gain normalizer worker (`-14 LUFS`).
- **Caption UI Safe Zone Collision**: Automatically shifts text Y-offset coordinates up by 80px and re-renders caption layer.
- **Aspect Ratio Padding**: Auto-scales video source layer to fill 1080x1920 canvas.

Creatives failing unrepairable checks are rejected with a detailed `IPostQCReport` and re-queued for generation.
