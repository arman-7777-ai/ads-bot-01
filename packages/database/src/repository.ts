import { ITenantContext, IBaseEntity, MetaOSError } from '@metaos/core';

export interface IBaseRepository<T extends IBaseEntity> {
  findById(context: ITenantContext, id: string): Promise<T | null>;
  findMany(context: ITenantContext, filter?: Record<string, unknown>): Promise<T[]>;
  create(context: ITenantContext, data: Omit<T, 'id' | 'tenantId' | 'createdAt' | 'updatedAt'>): Promise<T>;
  update(context: ITenantContext, id: string, data: Partial<T>): Promise<T>;
  delete(context: ITenantContext, id: string): Promise<boolean>;
}

/**
 * Abstract Base Tenant Repository enforcing tenant_id scoping on all persistence calls
 */
export abstract class BaseTenantRepository<T extends IBaseEntity> implements IBaseRepository<T> {
  protected abstract readonly tableName: string;
  private store: Map<string, T> = new Map();

  protected validateTenantContext(context: ITenantContext): void {
    if (!context || !context.tenantId) {
      throw new MetaOSError('Repository Call Blocked: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }
  }

  public async findById(context: ITenantContext, id: string): Promise<T | null> {
    this.validateTenantContext(context);
    const key = `${context.tenantId}:${id}`;
    const entity = this.store.get(key);
    if (!entity || entity.tenantId !== context.tenantId) {
      return null; // RLS tenant filter
    }
    return entity;
  }

  public async findMany(context: ITenantContext): Promise<T[]> {
    this.validateTenantContext(context);
    const results: T[] = [];
    for (const entity of this.store.values()) {
      if (entity.tenantId === context.tenantId) {
        results.push(entity);
      }
    }
    return results;
  }

  public async create(context: ITenantContext, data: Omit<T, 'id' | 'tenantId' | 'createdAt' | 'updatedAt'>): Promise<T> {
    this.validateTenantContext(context);
    const id = `uuid_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date();

    const entity: T = {
      ...(data as unknown as T),
      id,
      tenantId: context.tenantId,
      createdAt: now,
      updatedAt: now
    };

    const key = `${context.tenantId}:${id}`;
    this.store.set(key, entity);
    return entity;
  }

  public async update(context: ITenantContext, id: string, data: Partial<T>): Promise<T> {
    this.validateTenantContext(context);
    const existing = await this.findById(context, id);
    if (!existing) {
      throw new MetaOSError(`Entity not found in table '${this.tableName}' with ID '${id}'`, 'NOT_FOUND', 404);
    }

    const updated: T = {
      ...existing,
      ...data,
      id: existing.id,
      tenantId: context.tenantId,
      updatedAt: new Date()
    };

    const key = `${context.tenantId}:${id}`;
    this.store.set(key, updated);
    return updated;
  }

  public async delete(context: ITenantContext, id: string): Promise<boolean> {
    this.validateTenantContext(context);
    const key = `${context.tenantId}:${id}`;
    if (!this.store.has(key)) return false;
    return this.store.delete(key);
  }
}
