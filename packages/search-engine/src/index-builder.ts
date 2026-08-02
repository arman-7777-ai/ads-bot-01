import { MetaOSError, ITenantContext, UserRole } from '@metaos/core';

export type SearchEntityType = 'PRODUCT' | 'CAMPAIGN' | 'KNOWLEDGE' | 'MEMORY' | 'WORKFLOW' | 'COMMAND';

export interface ISearchableEntity {
  entityId: string;
  entityType: SearchEntityType;
  tenantId: string;
  displayTitle: string;
  description: string;
  keywords: string[];
  requiredRole?: UserRole;
  rankingScore: number;
  lastUpdated: string;
  metadata?: Record<string, unknown>;
}

/**
 * Permission-Aware Incremental Search Index Builder
 */
export class IncrementalIndexBuilder {
  private static tenantIndexes: Map<string, ISearchableEntity[]> = new Map();

  public static indexEntity(context: ITenantContext, entity: ISearchableEntity): void {
    if (!context || context.tenantId !== entity.tenantId) {
      throw new MetaOSError('Search Index Blocked: Tenant Mismatch', 'TENANT_MISMATCH', 403);
    }

    const current = this.tenantIndexes.get(context.tenantId) || [];
    const filtered = current.filter((e) => e.entityId !== entity.entityId);
    filtered.push(entity);
    this.tenantIndexes.set(context.tenantId, filtered);
  }

  public static getEntitiesForTenant(context: ITenantContext): ISearchableEntity[] {
    if (!context || !context.tenantId) {
      throw new MetaOSError('Search Read Blocked: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }

    const all = this.tenantIndexes.get(context.tenantId) || [];
    // RBAC Permission Scope Filtering: Filter out entities requiring higher role privileges
    return all.filter((e) => {
      if (!e.requiredRole) return true;
      if (context.userRole === 'OWNER') return true;
      if (context.userRole === 'ADMIN' && e.requiredRole !== 'OWNER') return true;
      return context.userRole === e.requiredRole;
    });
  }

  public static clearIndex(): void {
    this.tenantIndexes.clear();
  }
}
