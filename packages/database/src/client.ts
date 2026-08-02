import { ITenantContext, MetaOSError } from '@metaos/core';

export interface IDatabaseHealthStatus {
  isHealthy: boolean;
  activeConnections: number;
  idleConnections: number;
  latencyMs: number;
  statusMessage: string;
}

/**
 * Database Transaction Callback Type
 */
export type TransactionCallback<T> = (client: unknown) => Promise<T>;

/**
 * PostgreSQL Connection Pool Manager Skeleton
 */
export class DatabasePoolManager {
  private static instance: DatabasePoolManager | null = null;
  private isConnected: boolean = false;

  private constructor() {}

  public static getInstance(): DatabasePoolManager {
    if (!DatabasePoolManager.instance) {
      DatabasePoolManager.instance = new DatabasePoolManager();
    }
    return DatabasePoolManager.instance;
  }

  public async connect(): Promise<void> {
    this.isConnected = true;
  }

  public async disconnect(): Promise<void> {
    this.isConnected = false;
  }

  public async checkHealth(): Promise<IDatabaseHealthStatus> {
    const startTime = Date.now();
    const latencyMs = Date.now() - startTime;

    return {
      isHealthy: this.isConnected,
      activeConnections: this.isConnected ? 2 : 0,
      idleConnections: this.isConnected ? 8 : 0,
      latencyMs,
      statusMessage: this.isConnected ? 'PostgreSQL Pool Healthy (pgvector active)' : 'Database Disconnected'
    };
  }

  /**
   * Executes a transaction block with mandatory RLS tenant scope setting.
   */
  public async withTransaction<T>(
    context: ITenantContext,
    callback: TransactionCallback<T>
  ): Promise<T> {
    if (!context || !context.tenantId) {
      throw new MetaOSError('Transaction Execution Blocked: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }

    try {
      // Set RLS local variable app.current_tenant_id = tenantId
      const result = await callback({ tenantId: context.tenantId });
      return result;
    } catch (error) {
      throw new MetaOSError(
        `Database Transaction Failed for Tenant '${context.tenantId}': ${(error as Error).message}`,
        'TRANSACTION_FAILED',
        500,
        { originalError: (error as Error).message }
      );
    }
  }
}
