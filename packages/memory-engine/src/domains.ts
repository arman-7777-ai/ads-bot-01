import { MetaOSError } from '@metaos/core';

export type MemoryDomain =
  | 'CONVERSATION'
  | 'WORKING'
  | 'SESSION'
  | 'BRAND'
  | 'STORE'
  | 'CAMPAIGN'
  | 'PRODUCT'
  | 'CUSTOMER'
  | 'KNOWLEDGE'
  | 'EXECUTION'
  | 'LEARNING'
  | 'PREFERENCE'
  | 'HISTORICAL_PERFORMANCE';

export interface IMemoryRecord<T = Record<string, unknown>> {
  memoryId: string;
  domain: MemoryDomain;
  tenantId: string;
  correlationId: string;
  source: string;
  timestamp: string;
  importanceScore: number; // 0.0 to 1.0
  embeddingRef?: number[];
  payload: T;
  version: number;
  metadata?: Record<string, unknown>;
}

/**
 * Creates strongly-typed immutable Memory Record
 */
export function createMemoryRecord<T>(params: {
  domain: MemoryDomain;
  tenantId: string;
  correlationId: string;
  source: string;
  payload: T;
  importanceScore?: number;
  embeddingRef?: number[];
  metadata?: Record<string, unknown>;
}): IMemoryRecord<T> {
  if (!params.tenantId) {
    throw new MetaOSError('Memory Record Creation Failed: Missing tenantId', 'INVALID_MEMORY_RECORD', 400);
  }

  const memoryId = `mem_${params.domain.toLowerCase()}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const timestamp = new Date().toISOString();

  return Object.freeze({
    memoryId,
    domain: params.domain,
    tenantId: params.tenantId,
    correlationId: params.correlationId,
    source: params.source,
    timestamp,
    importanceScore: params.importanceScore ?? 0.5,
    embeddingRef: params.embeddingRef,
    payload: params.payload,
    version: 1,
    metadata: params.metadata
  });
}
