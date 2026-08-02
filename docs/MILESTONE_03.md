# METAOS Engineering Milestone Contract: Milestone 03

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Milestone ID**: `MILESTONE_03`  
**Milestone Title**: Database Schema, Vector Extensions & Redis Primitives  
**Contract Status**: Baseline Approved Implementation Contract  
**Estimated Complexity**: 6 / 10  

---

## 1. Executive Summary
Milestone 03 establishes the relational database schemas, `pgvector` HNSW vector indexes, Redis cache configurations, and Row-Level Security (RLS) policies for METAOS. Managed under `@metaos/database`, this contract implements 30+ relational entities, list-partitioned tables by `tenant_id`, typed repository wrappers, and Redis queue connections.

---

## 2. Implementation Scope & Deliverables
- Database migration scripts deploying 30+ conceptual tables defined in [05_DATABASE_SCHEMA.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/05_DATABASE_SCHEMA.md).
- Enable `pgvector` extension and configure HNSW cosine distance vector indexes.
- Apply PostgreSQL Row-Level Security (RLS) policies enforcing `tenant_id` isolation.
- Configure Redis connection cluster in `@metaos/database/redis`.

---

## 3. Required Architecture References
- [05_DATABASE_SCHEMA.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/05_DATABASE_SCHEMA.md)
- [41_AUTH_AND_MULTI_TENANCY_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/41_AUTH_AND_MULTI_TENANCY_SYSTEM.md)

---

## 4. Acceptance Criteria & Definition of Done
1. Migration scripts execute cleanly on PostgreSQL 16 instance with zero errors.
2. Vector insert and HNSW cosine similarity search queries return top-k matches in < 80ms.
3. RLS policies block cross-tenant database reads in automated security test suite.

---

## 5. References to Related Documents
- [MILESTONE_02.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/MILESTONE_02.md)
- [05_DATABASE_SCHEMA.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/05_DATABASE_SCHEMA.md)
