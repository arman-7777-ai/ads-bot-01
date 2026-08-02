# Creative OS — Enterprise Research Engine

**Document ID**: `docs/creative-os/04_RESEARCH_ENGINE.md`  
**Classification**: Intelligence Subsystem Specification  
**Status**: Approved Official Blueprint  

---

## 1. Research Engine Mission & Scope

The **Enterprise Research Engine** (`ResearchEngineService`) is the intelligence backbone of Creative OS. Before any storyboard is drafted or video frame rendered, the Research Engine autonomously gathers, parses, categorizes, and vectorizes research data across 8 distinct domain dimensions:

```
[Product Context Ingestion] ───────┐
[Competitor Ad Library Scraping] ──┼──► [Multimodal Extraction Engine] ──► [Vector Store & Knowledge Base]
[Public Trend Scraper] ───────────┤   (OCR, Whisper, Vision AI)            (cid_knowledge_elements)
[Hook & Angle Taxonomy] ──────────┘                                                 │
                                                                                    ▼
                                                                        [Creative Director Agent]
```

---

## 2. Research Dimensions & Data Sources

### 2.1 Product Understanding
- **Sources**: Shopify GraphQL API (`@metaos/connector-shopify`), product URLs, uploaded raw clips, product images.
- **Extracted Attributes**: Unique Selling Propositions (USPs), core ingredients/materials, texture/sensory properties, target audience pain points, problem-solution mapping, pricing tier, brand voice/tone.

### 2.2 Competitor Intelligence
- **Sources**: Meta Ad Library API, public brand channels.
- **Extracted Attributes**: Competitor ad volume, active duration (identifying long-running evergreen ads), creative formats (UGC vs. motion graphics), offer structures ("Buy 1 Get 1", "50% Off Flash Sale").

### 2.3 Public Creative Trends
- **Sources**: TikTok Creative Center, Meta Reels Trends, YouTube Shorts trend index.
- **Extracted Attributes**: Trending audio stems, viral meme formats, pacing patterns (cuts/sec), visual framing styles, popular transition effects.

### 2.4 Hook Taxonomy & Structure
- **Sources**: Internal high-performing hook library, historical Meta ad account performance data.
- **Extracted Attributes**: Hook classification (`CURIOSITY_GAP`, `PATTERN_INTERRUPT`, `PROBLEM_STATEMENT`, `TRANSFORMED_STATE`, `US_VS_THEM`), script verbiage, first 3-second visual action.

### 2.5 Caption & Copy Intelligence
- **Sources**: Top-performing Meta ad copy database, AI Safety compliance rules (`@metaos/ai-safety`).
- **Extracted Attributes**: Emoji placement density, primary text angle, headline character count, Call to Action (CTA) verbiage.

### 2.6 Editing & Visual Pacing Styles
- **Sources**: Multimodal frame analyzer (`@metaos/multimodal-engine`).
- **Extracted Attributes**: Cut frequency, shot duration distribution, camera movement type (handheld vs. smooth gimbal), color grading palette.

### 2.7 Music & Audio Intelligence
- **Sources**: Audio stem beat detection, spectral frequency analysis.
- **Extracted Attributes**: Beats per minute (BPM), drop timestamps, mood category, vocal clarity score.

### 2.8 Target Audience & Awareness Level
- **Sources**: Product review sentiment analysis, customer persona mapping.
- **Extracted Attributes**: Customer awareness stage (`UNAWARE`, `PROBLEM_AWARE`, `SOLUTION_AWARE`, `PRODUCT_AWARE`, `MOST_AWARE`), emotional triggers (`FOMO`, `STATUS_ELEVATION`, `RELIEF`, `EMPOWERMENT`).

---

## 3. Information Flow & Vector Memory Ingestion

1. **Ingestion Worker**: `cid-research` BullMQ worker fetches raw data streams.
2. **Multimodal Processing**:
   - Audio tracks are transcribed using `ITranscriptionProviderAdapter` (Whisper / Deepgram).
   - Video frames undergo OCR text detection and computer vision scene analysis using `IVisionProviderAdapter`.
3. **Vector Embedding**: Extracted research snippets are converted into 1536-dimensional dense vectors using `IEmbeddingProviderAdapter` (OpenAI `text-embedding-3-large`).
4. **Knowledge Storage**: Embeddings and structured payloads are saved in `cid_knowledge_elements` table with pgvector HNSW cosine similarity indexes.
5. **RRF Retrieval**: When the Creative Director plans a new project, it executes Reciprocal Rank Fusion (RRF) hybrid search to retrieve top 5 matching winning research patterns.
