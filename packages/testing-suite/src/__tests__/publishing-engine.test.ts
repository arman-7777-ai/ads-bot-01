import assert from 'node:assert';
import { test, describe } from 'node:test';
import {
  CreativeResearchEngine,
  VideoIntelligenceEngine,
  TimelineIntelligenceEngine,
  EditingEngine,
  RenderEngine,
  PublishingEngine,
  ExperimentEngine,
  WinnerDetectionEngine,
  OptimizationEngine,
  ScalingEngine,
  IPublishingResult
} from '@metaos/creative-runtime';
import { createTenantContext } from '@metaos/auth';
import { MemoryManager } from '@metaos/memory-engine';

describe('Milestone 6 Autonomous Publishing, Experimentation & Learning Engine Test Suite', () => {
  test('PublishingEngine deploys Meta campaign, conducts winner detection, scales budget, and retrains CreativeDNA in MemoryManager', async () => {
    const context = createTenantContext('tenant_pub_test', 'user_pub_123', 'OWNER');

    // 1. Upstream Pipeline: Research -> Video -> Timeline -> Edit -> Render
    const researchReport = await CreativeResearchEngine.executeResearchPipeline(context, {
      productName: 'METAOS AI Media Buyer',
      productDescription: 'Autonomous AI Operating System for Meta Ads',
      productCategory: 'SaaS Marketing Automation'
    });

    const videoProfile = await VideoIntelligenceEngine.analyzeMediaAsset(context, {
      assetId: 'ast_pub_ugc_footage'
    });

    const timelineResult = await TimelineIntelligenceEngine.generateTimelineBlueprints(context, {
      researchReportId: researchReport.id,
      videoAnalysisId: videoProfile.id
    });

    const editingProject = await EditingEngine.generateEditingProject(context, {
      timelineResultId: timelineResult.id
    });

    const renderResult = await RenderEngine.executeRenderPipeline(context, {
      editingProjectId: editingProject.id
    });

    // 2. Autonomous Publishing
    const publishResult = await PublishingEngine.publishCreatives(context, {
      renderJobResultId: renderResult.id,
      campaignName: 'METAOS Autonomous Scaling Campaign',
      dailyBudget: 200.0
    });

    assert.ok(publishResult.id);
    assert.strictEqual(publishResult.tenantId, 'tenant_pub_test');
    assert.strictEqual(publishResult.renderJobResultId, renderResult.id);
    assert.strictEqual(publishResult.status, 'PUBLISHED');
    assert.ok(publishResult.campaignId.startsWith('cmp_meta_'));
    assert.ok(publishResult.adIds.length >= 1);

    // 3. Winner Detection & Optimization Recommendations
    const winner = WinnerDetectionEngine.detectWinningVariant(renderResult);
    assert.ok(winner.winningVariantId);
    assert.ok(winner.metrics.roas >= 4.0);

    const recs = OptimizationEngine.generateRecommendations(winner);
    assert.ok(recs.length >= 1);
    assert.strictEqual(recs[0].action, 'SCALE_BUDGET');

    // 4. Scaling Engine Budget Increase Execution
    const scaledBudget = await ScalingEngine.executeBudgetScale(context, publishResult.campaignId, 200.0);
    assert.strictEqual(scaledBudget, 250.0); // +25% scaling

    // 5. Experiment Engine A/B Testing
    const exp = await ExperimentEngine.createABTest(context, {
      publishId: publishResult.id,
      testType: 'HOOK',
      dailyBudgetPerVariant: 50.0
    });
    assert.ok(exp.experimentId);

    // 6. Memory Persistence Verification
    const recallRes = await MemoryManager.recallLongTermMemory(context, publishResult.id);
    assert.ok(recallRes.records);

    // 7. Fetch by ID & List History
    const fetched = await PublishingEngine.getPublishingResult(context, publishResult.id);
    assert.ok(fetched);
    assert.strictEqual(fetched?.id, publishResult.id);

    const history = await PublishingEngine.listPublishingHistory(context);
    assert.ok(history.length >= 1);
    assert.strictEqual(history.find((p: IPublishingResult) => p.id === publishResult.id)?.renderJobResultId, renderResult.id);
  });

  test('PublishingEngine fails gracefully with UPSTREAM_METADATA_MISSING when render ID is invalid', async () => {
    const context = createTenantContext('tenant_pub_err', 'user_err_123', 'OWNER');

    await assert.rejects(
      async () => {
        await PublishingEngine.publishCreatives(context, {
          renderJobResultId: 'non_existent_render_job_id',
          campaignName: 'Invalid Test Campaign',
          dailyBudget: 100.0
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
