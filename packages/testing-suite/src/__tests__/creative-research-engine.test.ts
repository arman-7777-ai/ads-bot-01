import assert from 'node:assert';
import { test, describe } from 'node:test';
import { CreativeResearchEngine, ICreativeResearchReport } from '@metaos/creative-runtime';
import { createTenantContext } from '@metaos/auth';
import { MemoryManager } from '@metaos/memory-engine';

describe('Milestone 1 Creative Research Engine Test Suite', () => {
  test('CreativeResearchEngine executes research pipeline, generates Creative DNA, and persists to MemoryManager', async () => {
    const context = createTenantContext('tenant_research_test', 'user_research_123', 'OWNER');
    const input = {
      productName: 'METAOS AI Media Buyer',
      productDescription: 'Autonomous AI Operating System for Meta Ads & Shopify Store Scaling',
      productCategory: 'SaaS Marketing Automation',
      targetCountry: 'US',
      targetAudience: 'E-Commerce Store Owners & Media Buyers',
      brandVoice: 'Authoritative & Direct Response'
    };

    // 1. Execute Research Pipeline
    const report = await CreativeResearchEngine.executeResearchPipeline(context, input);

    assert.ok(report.id);
    assert.strictEqual(report.tenantId, 'tenant_research_test');
    assert.strictEqual(report.productProfile.productName, 'METAOS AI Media Buyer');
    assert.ok(report.competitors.length >= 2);
    assert.ok(report.hooks.length >= 4);
    assert.ok(report.captions.length >= 3);
    assert.ok(report.creativeDna.visualStyle);
    assert.ok(report.creativeDna.conversionAngle);

    // 2. Verify Memory Persistence under MemoryManager
    const recallRes = await MemoryManager.recallLongTermMemory(context, report.id);
    assert.ok(recallRes.records);

    // 3. Retrieve Report by ID
    const fetched = await CreativeResearchEngine.getResearchReport(context, report.id);
    assert.ok(fetched);
    assert.strictEqual(fetched?.id, report.id);

    // 4. List Research History
    const history = await CreativeResearchEngine.listResearchHistory(context);
    assert.ok(history.length >= 1);
    assert.strictEqual(history.find((r: ICreativeResearchReport) => r.id === report.id)?.input.productName, 'METAOS AI Media Buyer');
  });
});
