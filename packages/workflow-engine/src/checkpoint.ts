import { RedisCacheClient } from '@metaos/database';
import { IWorkflowContext } from './state-machine.js';
import { ITenantContext, MetaOSError } from '@metaos/core';

export interface IWorkflowCheckpoint {
  checkpointId: string;
  workflowId: string;
  tenantId: string;
  contextSnapshot: IWorkflowContext;
  savedAt: string;
}

/**
 * Checkpoint Store & Replay Recovery Engine
 */
export class WorkflowCheckpointStore {
  public static async saveCheckpoint(context: ITenantContext, workflowCtx: IWorkflowContext): Promise<string> {
    this.validateTenant(context, workflowCtx.tenantId);

    const redis = RedisCacheClient.getInstance();
    const checkpointId = `chk_${workflowCtx.workflowId}_${Date.now()}`;
    const key = `wf_chk:${workflowCtx.tenantId}:${workflowCtx.workflowId}`;

    const checkpoint: IWorkflowCheckpoint = {
      checkpointId,
      workflowId: workflowCtx.workflowId,
      tenantId: workflowCtx.tenantId,
      contextSnapshot: workflowCtx,
      savedAt: new Date().toISOString()
    };

    await redis.set(key, checkpoint, 86400 * 7); // 7 days TTL
    return checkpointId;
  }

  public static async getLatestCheckpoint(context: ITenantContext, workflowId: string): Promise<IWorkflowCheckpoint | null> {
    const redis = RedisCacheClient.getInstance();
    const key = `wf_chk:${context.tenantId}:${workflowId}`;
    return redis.get<IWorkflowCheckpoint>(key);
  }

  private static validateTenant(context: ITenantContext, targetTenantId: string): void {
    if (!context || context.tenantId !== targetTenantId) {
      throw new MetaOSError('Checkpoint Store Blocked: Tenant Mismatch', 'TENANT_MISMATCH', 403);
    }
  }
}
