import assert from 'node:assert';
import { test, describe } from 'node:test';
import {
  CreativeResearchEngine,
  VideoIntelligenceEngine,
  TimelineIntelligenceEngine,
  EditingEngine,
  IEditingProject
} from '@metaos/creative-runtime';
import { createTenantContext } from '@metaos/auth';
import { MemoryManager } from '@metaos/memory-engine';

describe('Milestone 4 AI Editing Engine Test Suite', () => {
  test('EditingEngine processes Timeline Blueprint and generates production editing project with export adapters', async () => {
    const context = createTenantContext('tenant_edit_test', 'user_edit_123', 'OWNER');

    // 1. Generate Research Report Upstream
    const researchReport = await CreativeResearchEngine.executeResearchPipeline(context, {
      productName: 'METAOS AI Media Buyer',
      productDescription: 'Autonomous AI Operating System for Meta Ads',
      productCategory: 'SaaS Marketing Automation'
    });

    // 2. Generate Video Intelligence Profile Upstream
    const videoProfile = await VideoIntelligenceEngine.analyzeMediaAsset(context, {
      assetId: 'ast_edit_ugc_footage'
    });

    // 3. Generate Timeline Blueprint Upstream
    const timelineResult = await TimelineIntelligenceEngine.generateTimelineBlueprints(context, {
      researchReportId: researchReport.id,
      videoAnalysisId: videoProfile.id
    });

    // 4. Execute AI Editing Engine
    const project = await EditingEngine.generateEditingProject(context, {
      timelineResultId: timelineResult.id,
      brandColor: '#FF6B00',
      captionTemplate: 'YELLOW_BOLD_BOX_SUBTITLE'
    });

    assert.ok(project.id);
    assert.strictEqual(project.tenantId, 'tenant_edit_test');
    assert.strictEqual(project.timelineResultId, timelineResult.id);

    // 5. Verify Sub-Engine Outputs (Captions, Transitions, Motion, Audio, Color, Music, Effects)
    assert.strictEqual(project.captionConfig.style, 'YELLOW_BOLD_BOX_SUBTITLE');
    assert.strictEqual(project.captionConfig.highlightColor, '#FF6B00');
    assert.strictEqual(project.transitionConfig.type, 'ZOOM');
    assert.strictEqual(project.audioConfig.beatSyncBpm, 124);
    assert.ok(project.effectConfigs.length >= 3);

    // 6. Verify Export Adapters (Remotion, FFmpeg, Premiere XML, DaVinci, CapCut)
    assert.ok(project.exportAdapters.REMOTION);
    assert.ok(project.exportAdapters.FFMPEG);
    assert.ok(project.exportAdapters.PREMIERE_XML);
    assert.ok(project.exportAdapters.DAVINCI_RESOLVE);
    assert.ok(project.exportAdapters.CAPCUT_EXPORT);

    // 7. Verify Memory Manager Persistence
    const recallRes = await MemoryManager.recallLongTermMemory(context, project.id);
    assert.ok(recallRes.records);

    // 8. Fetch Project by ID & List History
    const fetched = await EditingEngine.getEditingProject(context, project.id);
    assert.ok(fetched);
    assert.strictEqual(fetched?.id, project.id);

    const history = await EditingEngine.listEditingHistory(context);
    assert.ok(history.length >= 1);
    assert.strictEqual(history.find((p: IEditingProject) => p.id === project.id)?.timelineResultId, timelineResult.id);
  });

  test('EditingEngine fails gracefully with UPSTREAM_METADATA_MISSING when timeline ID is invalid', async () => {
    const context = createTenantContext('tenant_edit_err', 'user_err_123', 'OWNER');

    await assert.rejects(
      async () => {
        await EditingEngine.generateEditingProject(context, {
          timelineResultId: 'non_existent_timeline_result_id'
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
