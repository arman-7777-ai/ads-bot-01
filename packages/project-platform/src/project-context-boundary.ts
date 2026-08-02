import { dbV2Store, IProjectRecord } from '@metaos/database';
import { ITenantContext, MetaOSError } from '@metaos/core';

export class ProjectContextBoundaryManager {
  public static async createProject(
    context: ITenantContext,
    workspaceId: string,
    name: string,
    description?: string,
    systemPrompt?: string
  ): Promise<IProjectRecord> {
    const projId = `proj_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date();

    const record: IProjectRecord = {
      id: projId,
      tenantId: context.tenantId,
      workspaceId,
      name,
      description: description || 'METAOS AI Context Boundary Project',
      systemPrompt: systemPrompt || 'You are an expert Meta Ads & Shopify E-Commerce AI Copilot.',
      createdAt: now,
      updatedAt: now
    };

    dbV2Store.projects.set(projId, record);
    return record;
  }

  public static async listProjects(context: ITenantContext, workspaceId?: string): Promise<IProjectRecord[]> {
    const results: IProjectRecord[] = [];
    for (const proj of dbV2Store.projects.values()) {
      if (proj.tenantId === context.tenantId) {
        if (workspaceId && proj.workspaceId !== workspaceId) continue;
        results.push(proj);
      }
    }
    return results;
  }

  public static async getProject(context: ITenantContext, projectId: string): Promise<IProjectRecord> {
    const proj = dbV2Store.projects.get(projectId);
    if (!proj || proj.tenantId !== context.tenantId) {
      throw new MetaOSError(`Project '${projectId}' not found`, 'NOT_FOUND', 404);
    }
    return proj;
  }
}
