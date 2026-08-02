import assert from 'node:assert';
import { test, describe } from 'node:test';
import {
  CreativeResearchEngine,
  VideoIntelligenceEngine,
  TimelineIntelligenceEngine,
  ITimelineEngineResult
} from '@metaos/creative-runtime';
import { createTenantContext } from '@metaos/auth';
import { MemoryManager } from '@metaos/memory-engine';

describe('Milestone 3 Timeline Intelligence Engine Test Suite', () => {
  test('TimelineIntelligenceEngine consumes real Research Report and Video Intelligence metadata to generate 15 strategy variants', async () => {
    const context = createTenantContext('tenant_timeline_test', 'user_timeline_123', 'OWNER');

    // 1. Generate Real Research Report Upstream
    const researchReport = await CreativeResearchEngine.executeResearchPipeline(context, {
      productName: 'METAOS AI Media Buyer',
      productDescription: 'Autonomous AI Operating System for Meta Ads',
      productCategory: 'SaaS Marketing Automation'
    });

    // 2. Generate Real Video Intelligence Profile Upstream
    const videoProfile = await VideoIntelligenceEngine.analyzeMediaAsset(context, {
      assetId: 'ast_timeline_ugc_footage',
      mimeType: 'video/mp4'
    });

    // 3. Generate Timeline Blueprints
    const result = await TimelineIntelligenceEngine.generateTimelineBlueprints(context, {
      researchReportId: researchReport.id,
      videoAnalysisId: videoProfile.id,
      durationTargetSeconds: 15,
      aspectRatio: '9:16'
    });

    assert.ok(result.id);
    assert.strictEqual(result.tenantId, 'tenant_timeline_test');
    assert.strictEqual(result.totalVariantsCount, 15);
    assert.strictEqual(result.variants.length, 15);

    // 4. Verify Dedicated 3-Second Hook Optimization
    assert.ok(result.primaryTimeline.hookOptimizationScore >= 4.5);
    assert.ok(result.primaryTimeline.overallQualityScore >= 4.5);
    assert.strictEqual(result.primaryTimeline.tracks[0].clips[0].storyContribution, 'HOOK');

    // 5. Verify Memory Persistence
    const recallRes = await MemoryManager.recallLongTermMemory(context, result.id);
    assert.ok(recallRes.records);

    // 6. Verify Fetch by ID & List History
    const fetched = await TimelineIntelligenceEngine.getTimelineBlueprint(context, result.id);
    assert.ok(fetched);
    assert.strictEqual(fetched?.id, result.id);

    const history = await TimelineIntelligenceEngine.listTimelineHistory(context);
    assert.ok(history.length >= 1);
    assert.strictEqual(history.find((res: ITimelineEngineResult) => res.id === result.id)?.researchReportId, researchReport.id);
  });

  test('TimelineIntelligenceEngine fails gracefully with UPSTREAM_METADATA_MISSING when IDs are invalid', async () => {
    const context = createTenantContext('tenant_timeline_err', 'user_err_123', 'OWNER');

    await assert.rejects(
      async () => {
        await TimelineIntelligenceEngine.generateTimelineBlueprints(context, {
          researchReportId: 'non_existent_report_id',
          videoAnalysisId: 'non_existent_video_id'
        });
      },
      (err: any) => {
        assert.strictEqual(err.code, 'UPSTREAM_METADATA_MISSING');
        assert.strictEqual(err.statusCode, 404);
        return true;
      }
    );
  });
});
