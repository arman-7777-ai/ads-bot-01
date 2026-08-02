# METAOS Master System Architecture Specification: Conceptual Database Schema

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-05-SCHEMA`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Conceptual Database Architecture & Entity Relationship Standard  

---

## 1. Executive Summary
This document provides the exhaustive conceptual database schema for METAOS. Designed for PostgreSQL 16 with the `pgvector` extension and Redis caching primitives, the data architecture enforces strict multi-tenant data isolation (`tenant_id` Row-Level Security), high-performance relational mapping across Shopify and Meta entities, hybrid vector embedding storage, episodic memory logs, and immutable audit trails.

---

## 2. Entity Relationship Blueprint

```mermaid
erDiagram
    ORGANIZATIONS ||--|{ USERS : contains
    ORGANIZATIONS ||--|{ SHOPIFY_STORES : owns
    ORGANIZATIONS ||--|{ META_AD_ACCOUNTS : owns
    
    SHOPIFY_STORES ||--|{ PRODUCTS : catalog
    PRODUCTS ||--|{ VARIANTS : has
    SHOPIFY_STORES ||--|{ ORDERS : processes
    ORDERS ||--|{ CUSTOMERS : placed_by

    META_AD_ACCOUNTS ||--|{ CAMPAIGNS : runs
    CAMPAIGNS ||--|{ AD_SETS : contains
    AD_SETS ||--|{ ADS : contains
    ADS ||--|| AD_CREATIVES : uses

    ORGANIZATIONS ||--|{ CONVERSATIONS : conducts
    CONVERSATIONS ||--|{ MESSAGES : stores
    MESSAGES ||--|{ ENTITY_REFERENCES : tags

    ORGANIZATIONS ||--|{ VECTOR_EMBEDDINGS : indexes
    ORGANIZATIONS ||--|{ AUDIT_LOGS : records
```

---

## 3. Core Conceptual Entity Schemas

### 3.1 Tenancy & Identity Layer
- **`organizations`**: Master tenant table (`id`, `name`, `slug`, `plan_tier`, `created_at`, `updated_at`).
- **`users`**: Tenant users (`id`, `organization_id`, `clerk_user_id`, `email`, `role`, `name`, `created_at`).
- **`roles_and_permissions`**: Fine-grained RBAC mapping (`id`, `organization_id`, `user_id`, `permission_keys`).

### 3.2 Connector & OAuth Layer
- **`shopify_stores`**: Connected Shopify stores (`id`, `organization_id`, `shop_domain`, `encrypted_access_token`, `sync_status`, `last_synced_at`).
- **`meta_ad_accounts`**: Connected Meta Ad Accounts (`id`, `organization_id`, `ad_account_id`, `name`, `currency`, `encrypted_user_token`, `sync_status`).

### 3.3 Shopify E-Commerce Entities
- **`products`**: Catalog items (`id`, `organization_id`, `shopify_store_id`, `shopify_product_id`, `title`, `vendor`, `product_type`, `status`, `tags`).
- **`product_variants`**: Specific SKUs (`id`, `product_id`, `shopify_variant_id`, `sku`, `price`, `compare_at_price`, `cogs`, `inventory_quantity`).
- **`orders`**: Customer orders (`id`, `organization_id`, `shopify_store_id`, `shopify_order_id`, `total_price`, `subtotal_price`, `total_tax`, `currency`, `processed_at`).
- **`customers`**: Store buyers (`id`, `organization_id`, `shopify_customer_id`, `total_orders`, `total_spent`, `predicted_ltv`).

### 3.4 Meta Advertising Entities
- **`campaigns`**: Ad campaigns (`id`, `organization_id`, `meta_ad_account_id`, `meta_campaign_id`, `name`, `objective`, `status`, `daily_budget`, `lifetime_budget`).
- **`ad_sets`**: Target ad sets (`id`, `campaign_id`, `meta_ad_set_id`, `name`, `targeting_spec`, `bid_amount`, `status`).
- **`ads`**: Individual ads (`id`, `ad_set_id`, `meta_ad_id`, `name`, `status`, `creative_id`).
- **`ad_creatives`**: Creative assets (`id`, `organization_id`, `meta_creative_id`, `name`, `title`, `body_copy`, `image_url`, `video_url`, `visual_ocr_summary`).
- **`performance_insights`**: Time-series metrics (`id`, `entity_type`, `entity_id`, `date`, `spend`, `impressions`, `clicks`, `ctr`, `cpc`, `roas`, `cpa`).

### 3.5 Intelligence, Memory & RAG Layer
- **`conversations`**: Workspace chat sessions (`id`, `organization_id`, `user_id`, `title`, `created_at`, `updated_at`).
- **`messages`**: Individual prompts/responses (`id`, `conversation_id`, `sender_type`, `content`, `tokens_used`, `widget_payload_json`).
- **`entity_references`**: Mention links (`id`, `message_id`, `entity_type`, `entity_id`, `raw_token`).
- **`episodic_memory`**: Long-term agent memory (`id`, `organization_id`, `memory_type`, `summary_text`, `importance_score`, `embedding_vector`).
- **`knowledge_documents`**: Ingested store policies/playbooks (`id`, `organization_id`, `title`, `content_body`).
- **`vector_embeddings`**: `pgvector` store (`id`, `organization_id`, `source_type`, `source_id`, `chunk_content`, `embedding` vector(1536)).

### 3.6 Workflows, Operations & Governance
- **`workflows`**: Defined automation pipelines (`id`, `organization_id`, `name`, `trigger_type`, `state_machine_json`).
- **`workflow_runs`**: Execution instances (`id`, `workflow_id`, `status`, `started_at`, `completed_at`, `log_output`).
- **`prompt_versions`**: Prompt registry store (`id`, `prompt_id`, `version`, `prompt_template`, `is_active`).
- **`token_usage_logs`**: Tenant cost metering (`id`, `organization_id`, `user_id`, `agent_name`, `tokens_input`, `tokens_output`, `estimated_cost_usd`).
- **`audit_logs`**: Immutable security log (`id`, `organization_id`, `user_id`, `action`, `resource_type`, `resource_id`, `ip_address`, `timestamp`).

---

## 4. Indexing & Partitioning Strategy

```mermaid
graph TD
    Partition[Partition Strategy - List Partitioning by tenant_id] --> Table1[Tenant Partition: org_1001]
    Partition --> Table2[Tenant Partition: org_1002]

    IndexStrategy[Index Strategy] --> HNSW[HNSW Index on vector_embeddings.embedding]
    IndexStrategy --> BTree[B-Tree Indexes on Foreign Keys & Entity IDs]
    IndexStrategy --> GIN[GIN Indexes on JSONB metadata fields]
```

1. **Table Partitioning**: High-volume tables (`performance_insights`, `messages`, `vector_embeddings`, `audit_logs`) use list partitioning by `organization_id`.
2. **Vector Indexing**: HNSW index on `vector_embeddings.embedding` using cosine distance operator (`vector_cosine_ops`) with `m=16`, `ef_construction=64`.
3. **B-Tree & GIN Indexes**: Compound B-Tree indexes on `(organization_id, created_at)` and GIN indexes on JSONB fields (`targeting_spec`, `widget_payload_json`).

---

## 5. Retention & Data Cleanup Policies
- `performance_insights`: Retained hot for 365 days; archived cold to Object Storage (S3/GCS) in Parquet format thereafter.
- `audit_logs`: Immutable 7-year retention to ensure SOC2 compliance.
- `vector_embeddings`: Re-indexed dynamically upon product catalog or ad creative deletion.

---

## 6. References to Related Documents
- [02_SYSTEM_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/02_SYSTEM_ARCHITECTURE.md)
- [06_BACKEND_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/06_BACKEND_ARCHITECTURE.md)
- [DEPENDENCIES.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/DEPENDENCIES.md)
