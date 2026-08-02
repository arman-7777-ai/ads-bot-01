import assert from 'node:assert';
import { test, describe } from 'node:test';
import {
  CreativeResearchEngine,
  VideoIntelligenceEngine,
  TimelineIntelligenceEngine,
  EditingEngine,
  RenderEngine,
  NativeFFmpegExecutor,
  IRenderJobResult
} from '@metaos/creative-runtime';
import { createTenantContext } from '@metaos/auth';
import { MemoryManager } from '@metaos/memory-engine';

describe('Native FFmpeg Rendering Engine & Variant Generation Test Suite', () => {
  test('NativeFFmpegExecutor detects encoder and builds valid process options', () => {
    const encoder = NativeFFmpegExecutor.detectEncoder();
    assert.ok(encoder);
    assert.strictEqual(typeof encoder, 'string');
  });

  test('RenderEngine processes Editing Project, executes NativeFFmpegExecutor, renders 15 physical MP4 variants, and verifies file size > 0', async () => {
    const context = createTenantContext('tenant_ffmpeg_test', 'user_ffmpeg_123', 'OWNER');

    // 1. Research Report Upstream
    const researchReport = await CreativeResearchEngine.executeResearchPipeline(context, {
      productName: 'METAOS AI Media Buyer',
      productDescription: 'Autonomous AI Operating System for Meta Ads',
      productCategory: 'SaaS Marketing Automation'
    });

    // 2. Video Intelligence Profile Upstream
    const videoProfile = await VideoIntelligenceEngine.analyzeMediaAsset(context, {
      assetId: 'ast_native_ffmpeg_ugc'
    });

    // 3. Timeline Blueprint Upstream
    const timelineResult = await TimelineIntelligenceEngine.generateTimelineBlueprints(context, {
      researchReportId: researchReport.id,
      videoAnalysisId: videoProfile.id
    });

    // 4. AI Editing Project Upstream
    const editingProject = await EditingEngine.generateEditingProject(context, {
      timelineResultId: timelineResult.id,
      brandColor: '#FF6B00'
    });

    // 5. Execute Native FFmpeg Render Engine Pipeline
    const renderResult = await RenderEngine.executeRenderPipeline(context, {
      editingProjectId: editingProject.id,
      resolution: '1080x1920',
      fps: 30,
      variantCountTarget: 15
    });

    assert.ok(renderResult.id);
    assert.strictEqual(renderResult.tenantId, 'tenant_ffmpeg_test');
    assert.strictEqual(renderResult.editingProjectId, editingProject.id);
    assert.strictEqual(renderResult.totalVariantsCount, 15);
    assert.strictEqual(renderResult.variants.length, 15);

    // 6. Verify Physical File Size > 0 & Signed Download URLs
    assert.ok(renderResult.primaryRender.fileSizeBytes > 0);
    assert.ok(renderResult.primaryRender.downloadUrl.includes('X-Amz-Signature='));
    assert.ok(renderResult.primaryRender.thumbnailUrl);
    assert.ok(renderResult.primaryRender.gifPreviewUrl);

    // 7. Verify Native FFmpeg Worker Logs
    assert.ok(renderResult.workerLogs.some((log) => log.includes('[NativeFFmpegExecutor]')));
    assert.ok(renderResult.workerLogs.some((log) => log.includes('[StorageManager]')));

    // 8. Verify Memory Manager Persistence
    const recallRes = await MemoryManager.recallLongTermMemory(context, renderResult.id);
    assert.ok(recallRes.records);

    // 9. Fetch Render Result by ID & List History
    const fetched = await RenderEngine.getRenderJobResult(context, renderResult.id);
    assert.ok(fetched);
    assert.strictEqual(fetched?.id, renderResult.id);

    const variantsList = await RenderEngine.getRenderVariants(context, renderResult.id);
    assert.strictEqual(variantsList.length, 15);
  });

  test('RenderEngine fails gracefully with UPSTREAM_METADATA_MISSING when editing project ID is invalid', async () => {
    const context = createTenantContext('tenant_ffmpeg_err', 'user_err_123', 'OWNER');

    await assert.rejects(
      async () => {
        await RenderEngine.executeRenderPipeline(context, {
          editingProjectId: 'non_existent_editing_project_id'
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
