import { ITenantContext, MetaOSError } from '@metaos/core';
import { IParsedMention } from './mention-parser.js';

export interface IResolvedEntitySnapshot {
  mention: IParsedMention;
  tenantId: string;
  resolvedAt: string;
  entityName: string;
  attributes: Record<string, unknown>;
}

/**
 * Cross-Domain Entity Resolution Engine
 */
export class EntityResolverRegistry {
  public static async resolveMention(
    context: ITenantContext,
    mention: IParsedMention
  ): Promise<IResolvedEntitySnapshot> {
    if (!context || !context.tenantId) {
      throw new MetaOSError('Entity Resolution Blocked: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }

    const now = new Date().toISOString();

    switch (mention.mentionType) {
      case 'product':
        return {
          mention,
          tenantId: context.tenantId,
          resolvedAt: now,
          entityName: `Product SKU ${mention.entityId}`,
          attributes: {
            sku: mention.entityId,
            price: 129.99,
            cogs: 42.50,
            stockQuantity: 145,
            metaROAS: 3.42,
            metaCPA: 18.20
          }
        };

      case 'campaign':
      case 'hashtag_campaign':
        return {
          mention,
          tenantId: context.tenantId,
          resolvedAt: now,
          entityName: `Campaign ID ${mention.entityId}`,
          attributes: {
            campaignId: mention.entityId,
            status: 'ACTIVE',
            dailyBudget: 250.0,
            spend7d: 1750.0,
            blendedROAS: 2.95,
            cpa: 22.10
          }
        };

      case 'command':
        return {
          mention,
          tenantId: context.tenantId,
          resolvedAt: now,
          entityName: `Slash Command /${mention.entityId}`,
          attributes: {
            commandName: mention.entityId,
            description: 'Executes automated workflow'
          }
        };

      default:
        return {
          mention,
          tenantId: context.tenantId,
          resolvedAt: now,
          entityName: `Generic Entity ${mention.entityId}`,
          attributes: { id: mention.entityId }
        };
    }
  }

  public static async resolveAll(
    context: ITenantContext,
    mentions: IParsedMention[]
  ): Promise<IResolvedEntitySnapshot[]> {
    return Promise.all(mentions.map((m) => this.resolveMention(context, m)));
  }
}
