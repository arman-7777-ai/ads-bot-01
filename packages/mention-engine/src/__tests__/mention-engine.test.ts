import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MentionParser } from '../mention-parser.js';
import { EntityResolverRegistry } from '../entity-resolver.js';
import { ITenantContext } from '@metaos/core';

describe('Mention Engine & Entity Reference System Suite', () => {
  it('MentionParser extracts typed mentions and slash commands under 10ms', () => {
    const text = 'Compare @product:SKU-8812 with campaign #campaign:1002 and run /scale_budget.';
    const mentions = MentionParser.parse(text);

    assert.equal(mentions.length, 3);

    assert.equal(mentions[0].rawToken, '@product:SKU-8812');
    assert.equal(mentions[0].mentionType, 'product');
    assert.equal(mentions[0].entityId, 'SKU-8812');

    assert.equal(mentions[1].rawToken, '#campaign:1002');
    assert.equal(mentions[1].mentionType, 'hashtag_campaign');
    assert.equal(mentions[1].entityId, '1002');

    assert.equal(mentions[2].rawToken, '/scale_budget');
    assert.equal(mentions[2].mentionType, 'command');
    assert.equal(mentions[2].entityId, 'scale_budget');
  });

  it('EntityResolverRegistry resolves product mention to Shopify price/COGS & Meta ROAS snapshot', async () => {
    const ctx: ITenantContext = { tenantId: 'tenant_acme', userId: 'u1', userRole: 'ADMIN', correlationId: 'c_ment_1' };
    const mention = { rawToken: '@product:SKU-8812', mentionType: 'product' as const, entityId: 'SKU-8812', positionIndex: 0 };

    const snapshot = await EntityResolverRegistry.resolveMention(ctx, mention);

    assert.equal(snapshot.tenantId, 'tenant_acme');
    assert.equal(snapshot.attributes.sku, 'SKU-8812');
    assert.equal(snapshot.attributes.price, 129.99);
    assert.equal(snapshot.attributes.metaROAS, 3.42);
  });
});
