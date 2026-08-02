# Creative OS — Relational Database Schema & Vector Extensions

**Document ID**: `docs/creative-os/09_DATABASE_SCHEMA.md`  
**Classification**: Database Architecture Specification  
**Status**: Approved Official Blueprint  

---

## 1. Database Topology & Tenant Isolation

Creative OS extends `@metaos/database` by introducing **12 new relational tables** to `METAOS_TABLES`. Every table includes a mandatory indexed `tenant_id` column and enforces PostgreSQL Row-Level Security (RLS) policies.

```sql
-- PostgreSQL Row-Level Security Policy Macro
ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON <table_name>;
CREATE POLICY tenant_isolation_policy ON <table_name>
  FOR ALL
  USING (tenant_id = current_setting('app.current_tenant_id', true));
```

---

## 2. Table Inventory & Schema Definitions

### 1. `cid_projects`
- Primary creative project table.
- Columns: `id` (UUID PK), `tenant_id`, `product_id`, `name`, `status`, `target_variant_count`, `active_graph_id`, `created_at`, `updated_at`.

### 2. `cid_intents`
- Stores serialized `ICreativeIntent` specifications.
- Columns: `id` (UUID PK), `project_id` (FK), `tenant_id`, `awareness_level`, `emotional_angle`, `storytelling_style`, `pacing_style`, `intent_payload` (JSONB), `created_at`.

### 3. `cid_dna_profiles`
- Stores reusable `ICreativeDNA` profiles.
- Columns: `id` (UUID PK), `tenant_id`, `dna_name`, `version`, `hook_type`, `story_structure`, `audio_mood`, `fitness_score` (FLOAT), `gene_payload` (JSONB), `dna_embedding` (VECTOR(1536)), `created_at`, `updated_at`.

### 4. `cid_asset_graphs`
- Stores Asset Graph DAG revisions.
- Columns: `id` (UUID PK), `project_id` (FK), `tenant_id`, `revision` (INT), `root_node_id`, `export_node_id`, `created_at`, `updated_at`.

### 5. `cid_asset_nodes`
- Stores granular Asset Graph DAG nodes.
- Columns: `id` (UUID PK), `graph_id` (FK), `tenant_id`, `node_kind` (VARCHAR), `name`, `version` (INT), `sha256_hash`, `params` (JSONB), `inputs` (TEXT[]), `outputs` (TEXT[]), `is_dirty` (BOOLEAN), `render_cache_url`, `created_at`, `updated_at`.

### 6. `cid_knowledge_elements`
- Vector-indexed store cataloging winning creative patterns.
- Columns: `id` (UUID PK), `tenant_id`, `category` (VARCHAR), `element_name`, `performance_score` (FLOAT), `element_payload` (JSONB), `element_embedding` (VECTOR(1536)), `created_at`.

### 7. `cid_storyboards`
- Intermediate shot lists and script plans.
- Columns: `id` (UUID PK), `project_id` (FK), `tenant_id`, `revision` (INT), `shot_list` (JSONB), `auditor_status` (VARCHAR), `created_at`.

### 8. `cid_pre_inspections`
- Storyboard pre-render audit reports.
- Columns: `id` (UUID PK), `storyboard_id` (FK), `tenant_id`, `hook_score` (INT), `compliance_pass` (BOOLEAN), `report_payload` (JSONB), `created_at`.

### 9. `cid_post_qc_reports`
- Computer vision and audio QC inspection reports.
- Columns: `id` (UUID PK), `variant_id` (FK), `tenant_id`, `loudness_lufs` (FLOAT), `safe_zone_pass` (BOOLEAN), `subtitle_sync_delta_ms` (INT), `qc_passed` (BOOLEAN), `report_payload` (JSONB), `created_at`.

### 10. `cid_variants`
- Generated render variants.
- Columns: `id` (UUID PK), `project_id` (FK), `tenant_id`, `variant_index` (INT), `exploration_hypothesis`, `render_url`, `thumbnail_url`, `status` (VARCHAR), `created_at`.

### 11. `cid_performance_metrics`
- Meta Ads insights telemetry.
- Columns: `id` (UUID PK), `variant_id` (FK), `tenant_id`, `meta_ad_id`, `thumbstop_rate` (FLOAT), `hold_rate` (FLOAT), `ctr` (FLOAT), `roas` (FLOAT), `cpa` (FLOAT), `metrics_payload` (JSONB), `synced_at`.

### 12. `cid_project_memories`
- Persistent project memory.
- Columns: `id` (UUID PK), `project_id` (FK), `tenant_id`, `brand_kit` (JSONB), `user_preferences` (JSONB), `accepted_edits` (JSONB), `rejected_edits` (JSONB), `created_at`, `updated_at`.

---

## 3. HNSW Vector Cosine Indexes

```sql
-- Vector Cosine Similarity HNSW Index for Creative Knowledge Store
CREATE INDEX IF NOT EXISTS idx_cid_knowledge_vector_hnsw 
ON cid_knowledge_elements 
USING hnsw (element_embedding vector_cosine_ops) 
WITH (m = 16, ef_construction = 64);

-- Vector Cosine Similarity HNSW Index for Creative DNA Store
CREATE INDEX IF NOT EXISTS idx_cid_dna_vector_hnsw 
ON cid_dna_profiles 
USING hnsw (dna_embedding vector_cosine_ops) 
WITH (m = 16, ef_construction = 64);
```

---

## 4. In-Memory Schema Store (`SchemaV2Store`) Extensions

For local unit testing and sub-5ms lookup performance, `@metaos/database` updates `SchemaV2Store` (`dbV2Store`) with Maps for all 12 CID tables:
`cidProjects`, `cidIntents`, `cidDnaProfiles`, `cidAssetGraphs`, `cidAssetNodes`, `cidKnowledgeElements`, `cidStoryboards`, `cidPreInspections`, `cidPostQcReports`, `cidVariants`, `cidPerformanceMetrics`, `cidProjectMemories`.
