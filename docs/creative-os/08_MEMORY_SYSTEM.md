# Creative OS — Memory System & Continuous Learning

**Document ID**: `docs/creative-os/08_MEMORY_SYSTEM.md`  
**Classification**: Memory Architecture Specification  
**Status**: Approved Official Blueprint  

---

## 1. Creative Memory Architecture

Creative OS integrates directly into `@metaos/memory-engine`, extending memory storage across **7 new dedicated Creative Domains**:

```
                               ┌────────────────────────────────────────┐
                               │       @metaos/memory-engine            │
                               └───────────────────┬────────────────────┘
                                                   │
     ┌───────────┬───────────┬───────────┬─────────┴─────────┬───────────┬───────────┐
     ▼           ▼           ▼           ▼                   ▼           ▼           ▼
  [CREATIVE_  [CREATIVE_  [CREATIVE_  [ASSET_             [PRE_       [POST_     [PROJECT_
   INTENT]     DNA]        KNOWLEDGE]  GRAPH]              INSPECT]    QC]        MEMORY]
```

### 1.1 Registered Memory Domains

1. **`CREATIVE_INTENT`**: Stores serialized `ICreativeIntent` specifications, audience profiles, and strategic objectives per project.
2. **`CREATIVE_DNA`**: Stores reusable `ICreativeDNA` profiles, aesthetic gene maps, and fitness scores.
3. **`CREATIVE_KNOWLEDGE`**: Vector-indexed pgvector store cataloging winning hooks, offers, CTAs, audio moods, visual transitions, and story structures.
4. **`ASSET_GRAPH`**: Stores serialized Asset Graph DAG revisions, node state hashes, and node dependency trees.
5. **`PRE_INSPECTION`**: Stores storyboard audit reports, compliance scores, and section regeneration logs.
6. **`POST_QC`**: Stores computer vision and audio QC inspection reports.
7. **`PROJECT_MEMORY`**: Stores persistent user brand kits, font/color preferences, accepted edits, rejected edits, and winning ad creative lineage per project.

---

## 2. Closed-Loop Performance Feedback Loop

Creative OS establishes a self-learning intelligence feedback loop connecting post-publish Meta Ads performance metrics back to future creative generation:

```
[Meta Ads Platform API]
         │
         ▼
[DeepPerformanceIntelligenceService]
 (Fetches Thumbstop Rate, Hold Rate, Outbound CTR, ROAS, CPA, Watch Time, Fatigue, Shares, Saves)
         │
         ▼
[Performance DNA Distiller Agent]
 (Computes Performance Weight Vector & DNA Fitness Score)
         │
         ├──► Updates Creative DNA Fitness Score in cid_dna_profiles
         │
         └──► Vector Embeds High-Performing Creative Elements into CREATIVE_KNOWLEDGE Domain
```

---

## 3. Performance Weighting & Fitness Formula

The performance feedback system evaluates published ad creatives across a multi-metric composite score:

$$\text{FitnessScore} = 0.35 \cdot \text{ThumbstopRate} + 0.20 \cdot \text{HoldRate} + 0.20 \cdot \text{OutboundCTR} + 0.15 \cdot \text{NormalizedROAS} + 0.10 \cdot \text{ShareSaveRate}$$

Where:
- **Thumbstop Rate**: `3_second_video_views / impressions` (Target: > 35%)
- **Hold Rate**: `15_second_video_views / 3_second_video_views` (Target: > 20%)
- **Outbound CTR**: `outbound_clicks / impressions` (Target: > 1.5%)
- **Normalized ROAS**: `purchase_conversion_value / spend`

Creatives achieving a **FitnessScore > 0.85** have their hook scripts, visual transitions, music moods, and copy angles automatically vectorized into `cid_knowledge_elements`. When the Creative Director plans new ad campaigns for that product category, it retrieves these winning patterns using HNSW semantic vector search to guarantee continuous creative improvement over time.
