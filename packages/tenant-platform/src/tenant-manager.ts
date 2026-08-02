import { dbV2Store, ITenantRecord, IOrganizationRecord } from '@metaos/database';
import { ITenantContext, MetaOSError } from '@metaos/core';

export class TenantManager {
  public static async createTenant(name: string, tier: 'FREE' | 'PRO' | 'ENTERPRISE' | 'AGENCY' = 'FREE'): Promise<ITenantRecord> {
    const tenantId = `tenant_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'tenant-default';
    const now = new Date();

    const record: ITenantRecord = {
      id: tenantId,
      tenantId,
      name,
      slug,
      tier,
      createdAt: now,
      updatedAt: now
    };

    dbV2Store.tenants.set(tenantId, record);
    return record;
  }

  public static async getTenant(context: ITenantContext): Promise<ITenantRecord> {
    const tenant = dbV2Store.tenants.get(context.tenantId);
    if (!tenant) {
      throw new MetaOSError(`Tenant '${context.tenantId}' not found`, 'NOT_FOUND', 404);
    }
    return tenant;
  }

  public static async createOrganization(context: ITenantContext, name: string): Promise<IOrganizationRecord> {
    const orgId = `org_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const now = new Date();

    const orgRecord: IOrganizationRecord = {
      id: orgId,
      tenantId: context.tenantId,
      ownerId: context.userId,
      name,
      slug,
      createdAt: now,
      updatedAt: now
    };

    dbV2Store.organizations.set(orgId, orgRecord);
    return orgRecord;
  }
}
