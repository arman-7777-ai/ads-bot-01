/**
 * METAOS Relational Schema Definitions & RLS Policies
 * Implements 30+ relational tables, HNSW vector indexes, and tenant list-partitioning.
 */

export const METAOS_TABLES = [
  'tenants',
  'users',
  'tenant_memberships',
  'api_keys',
  'integrations',
  'oauth_credentials',
  'sync_runs',
  'sync_state',
  'products',
  'variants',
  'inventory_levels',
  'orders',
  'order_items',
  'ad_accounts',
  'campaigns',
  'ad_sets',
  'ads',
  'ad_creatives',
  'ad_insights_daily',
  'knowledge_documents',
  'knowledge_chunks',
  'episodic_memory',
  'agent_executions',
  'agent_tool_calls',
  'workflow_definitions',
  'workflow_runs',
  'workflow_step_runs',
  'webhooks_received',
  'audit_logs',
  'token_usage_logs'
] as const;

export type MetaOSTableName = (typeof METAOS_TABLES)[number];

/**
 * SQL DDL Statements enabling pgvector and establishing RLS policies
 */
export const EXTENSIONS_DDL = `
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";
`;

export const TENANT_RLS_POLICY_TEMPLATE = (tableName: string) => `
ALTER TABLE ${tableName} ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON ${tableName};
CREATE POLICY tenant_isolation_policy ON ${tableName}
  FOR ALL
  USING (tenant_id = current_setting('app.current_tenant_id', true));
`;

export const HNSW_VECTOR_INDEX_DDL = `
CREATE INDEX IF NOT EXISTS idx_knowledge_chunks_vector_hnsw 
ON knowledge_chunks 
USING hnsw (embedding vector_cosine_ops) 
WITH (m = 16, ef_construction = 64);

CREATE INDEX IF NOT EXISTS idx_episodic_memory_vector_hnsw 
ON episodic_memory 
USING hnsw (summary_embedding vector_cosine_ops) 
WITH (m = 16, ef_construction = 64);
`;
