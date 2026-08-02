import { ITenantContext, MetaOSError } from '@metaos/core';

export interface ISyncCheckpoint {
  tenantId: string;
  provider: string;
  lastSyncedAt: string;
  cursor?: string;
  recordsSyncedCount: number;
}

/**
 * Incremental Delta Synchronization Engine with Checkpoint Management
 */
export class DeltaSyncEngine {
  private static checkpoints: Map<string, ISyncCheckpoint> = new Map();

  public static getCheckpoint(tenantId: string, provider: string): ISyncCheckpoint | null {
    const key = `${tenantId}:${provider}`;
    return this.checkpoints.get(key) || null;
  }

  public static async executeIncrementalSync(
    context: ITenantContext,
    provider: string,
    syncFn: (lastCheckpoint: ISyncCheckpoint | null) => Promise<{ count: number; newCursor?: string }>
  ): Promise<ISyncCheckpoint> {
    if (!context || !context.tenantId) {
      throw new MetaOSError('Delta Sync Blocked: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }

    const key = `${context.tenantId}:${provider}`;
    const previous = this.checkpoints.get(key) || null;

    const result = await syncFn(previous);

    const updatedCheckpoint: ISyncCheckpoint = {
      tenantId: context.tenantId,
      provider,
      lastSyncedAt: new Date().toISOString(),
      cursor: result.newCursor,
      recordsSyncedCount: (previous?.recordsSyncedCount || 0) + result.count
    };

    this.checkpoints.set(key, updatedCheckpoint);
    return updatedCheckpoint;
  }

  public static clearCheckpoints(): void {
    this.checkpoints.clear();
  }
}
