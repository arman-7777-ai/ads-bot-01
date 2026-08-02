import { dbV2Store, IWorkspaceRecord } from '@metaos/database';
import { ITenantContext, MetaOSError } from '@metaos/core';

export class WorkspaceManager {
  public static async createWorkspace(
    context: ITenantContext,
    organizationId: string,
    name: string
  ): Promise<IWorkspaceRecord> {
    const wsId = `ws_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date();

    const record: IWorkspaceRecord = {
      id: wsId,
      tenantId: context.tenantId,
      organizationId,
      name,
      createdAt: now,
      updatedAt: now
    };

    dbV2Store.workspaces.set(wsId, record);
    return record;
  }

  public static async listWorkspaces(context: ITenantContext): Promise<IWorkspaceRecord[]> {
    const results: IWorkspaceRecord[] = [];
    for (const ws of dbV2Store.workspaces.values()) {
      if (ws.tenantId === context.tenantId) {
        results.push(ws);
      }
    }
    return results;
  }

  public static async getWorkspace(context: ITenantContext, workspaceId: string): Promise<IWorkspaceRecord> {
    const ws = dbV2Store.workspaces.get(workspaceId);
    if (!ws || ws.tenantId !== context.tenantId) {
      throw new MetaOSError(`Workspace '${workspaceId}' not found`, 'NOT_FOUND', 404);
    }
    return ws;
  }
}
