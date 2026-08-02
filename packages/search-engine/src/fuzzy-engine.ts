import { ISearchableEntity, IncrementalIndexBuilder } from './index-builder.js';
import { ITenantContext, MetaOSError } from '@metaos/core';

export interface ISearchResult {
  query: string;
  tenantId: string;
  searchLatencyMs: number;
  results: { entity: ISearchableEntity; matchScore: number }[];
}

/**
 * Weighted Fuzzy Search Engine (< 20ms search SLA target)
 */
export class FuzzySearchEngine {
  public static search(
    context: ITenantContext,
    query: string,
    topK: number = 10
  ): ISearchResult {
    const startTime = Date.now();

    if (!context || !context.tenantId) {
      throw new MetaOSError('Fuzzy Search Blocked: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }

    const availableEntities = IncrementalIndexBuilder.getEntitiesForTenant(context);
    const cleanQuery = (query || '').toLowerCase().trim();

    if (cleanQuery === '') {
      return {
        query,
        tenantId: context.tenantId,
        searchLatencyMs: Date.now() - startTime,
        results: availableEntities.slice(0, topK).map((e) => ({ entity: e, matchScore: e.rankingScore }))
      };
    }

    const matched: { entity: ISearchableEntity; matchScore: number }[] = [];

    for (const entity of availableEntities) {
      let score = 0;
      const titleLower = entity.displayTitle.toLowerCase();
      const descLower = entity.description.toLowerCase();

      if (titleLower.includes(cleanQuery)) score += 10;
      if (descLower.includes(cleanQuery)) score += 5;
      if (entity.keywords.some((k) => k.toLowerCase().includes(cleanQuery))) score += 7;

      if (score > 0) {
        matched.push({
          entity,
          matchScore: parseFloat((score * entity.rankingScore).toFixed(2))
        });
      }
    }

    const sorted = matched.sort((a, b) => b.matchScore - a.matchScore).slice(0, topK);
    const searchLatencyMs = Date.now() - startTime;

    if (searchLatencyMs > 20) {
      console.warn(`[FuzzySearchEngine] SLA Warning: Fuzzy search latency ${searchLatencyMs}ms > 20ms target`);
    }

    return {
      query,
      tenantId: context.tenantId,
      searchLatencyMs,
      results: sorted
    };
  }
}
