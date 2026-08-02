# METAOS Master System Architecture Specification: Multimodal Intelligence Engine

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-27-MULTIMODAL-ENGINE`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Visual Ad Asset & Multimodal Analysis Architecture Standard  

---

## 1. Executive Summary
The Multimodal Intelligence Engine (`@metaos/multimodal-engine`) processes visual and media assets within METAOS. Supporting static image ads, carousel ads, and video ad assets, the engine executes Optical Character Recognition (OCR), visual copy extraction, color contrast scoring, video frame breakdown, logo detection, and visual hook analysis. It transforms raw visual creative assets into structured JSON metadata used by the Creative Auditor Agent.

---

## 2. Multimodal Processing Pipeline

```mermaid
graph TD
    MediaAsset[Ad Creative Media: Image / Video URL] --> MediaIngest[Stage 1: Media Downloader & Transcoder]
    
    MediaIngest -- "Static Image" --> OCR[Stage 2A: Image OCR & Text Extraction]
    MediaIngest -- "Video Asset" --> FFmpeg[Stage 2B: FFmpeg Frame Extraction - 1 FPS]

    OCR --> ColorScorer[Stage 3A: Color Palette & Visual Contrast Analysis]
    FFmpeg --> KeyframeOCR[Stage 3B: Keyframe OCR & Visual Hook Analysis]

    ColorScorer --> VisionLLM[Stage 4: Vision LLM Inspector - gpt-4o vision]
    KeyframeOCR --> VisionLLM

    VisionLLM --> CreativeMetadata[Structured Creative Scorecard JSON]
```

---

## 3. Visual Analysis Outputs & Creative Metrics

- **Visual Text Hook**: Extracted text from first 3 seconds of video or primary static image header.
- **Visual Contrast Score ($S_{contrast}$)**: Measures foreground/background text readability ratio.
- **Copy-to-Image Ratio**: Calculates percentage of image area covered by text overlays. (Triggers Meta 20% text penalty warning if exceeded).

---

## 4. References to Related Documents
- [14_AGENT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/14_AGENT_SYSTEM.md)
- [26_BROWSER_CONTEXT_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/26_BROWSER_CONTEXT_ENGINE.md)
- [30_FILE_PROCESSING.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/30_FILE_PROCESSING.md)
