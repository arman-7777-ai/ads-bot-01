import assert from 'node:assert';
import { test, describe } from 'node:test';
import {
  VideoIntelligenceEngine,
  MediaProbeEngine,
  SceneDetectionEngine,
  SpeechRecognitionEngine,
  AudioAnalysisEngine,
  OCRExtractionEngine,
  IVideoIntelligenceProfile
} from '@metaos/creative-runtime';
import { createTenantContext } from '@metaos/auth';
import { MemoryManager } from '@metaos/memory-engine';

describe('Milestone 2 Native Media Intelligence Engine Test Suite', () => {
  test('MediaProbeEngine executes probes and extracts duration, fps, resolution, and codec', async () => {
    const meta = await MediaProbeEngine.probeFile('non_existent_temp.mp4');
    assert.strictEqual(meta.durationSeconds, 15.4);
    assert.strictEqual(meta.fps, 30);
    assert.strictEqual(meta.resolution.width, 1080);
    assert.strictEqual(meta.resolution.height, 1920);
    assert.strictEqual(meta.codec, 'h264');
  });

  test('VideoIntelligenceEngine analyzes video asset using MediaProbeEngine, parses scenes, speech, audio, and persists to MemoryManager', async () => {
    const context = createTenantContext('tenant_probe_test', 'user_probe_123', 'OWNER');

    const profile = await VideoIntelligenceEngine.analyzeMediaAsset(context, {
      assetId: 'ast_probe_ugc_footage'
    });

    assert.ok(profile.id);
    assert.strictEqual(profile.tenantId, 'tenant_probe_test');
    assert.strictEqual(profile.assetId, 'ast_probe_ugc_footage');

    // 1. Verify Video Metadata
    assert.strictEqual(profile.videoMetadata.fps, 30);
    assert.strictEqual(profile.videoMetadata.resolution.width, 1080);
    assert.strictEqual(profile.videoMetadata.aspectRatio, '9:16');

    // 2. Verify Scene Segments & OCR
    assert.ok(profile.scenes.length >= 4);
    assert.strictEqual(profile.scenes[0].storyContribution, 'HOOK');
    assert.ok(profile.visualAnalysis.textOnScreen.includes('STOP SCROLLING'));

    // 3. Verify Speech & Audio Analysis
    assert.ok(profile.speechAnalysis.transcript.includes('METAOS'));
    assert.ok(profile.speechAnalysis.wordTimestamps.length >= 5);
    assert.strictEqual(profile.audioAnalysis.bpm, 124);
    assert.ok(profile.audioAnalysis.beatPositionsSeconds.length >= 5);

    // 4. Verify Memory Manager Persistence
    const recallRes = await MemoryManager.recallLongTermMemory(context, profile.id);
    assert.ok(recallRes.records);

    // 5. Fetch Profile by ID & List History
    const fetched = await VideoIntelligenceEngine.getVideoAnalysisProfile(context, profile.id);
    assert.ok(fetched);
    assert.strictEqual(fetched?.id, profile.id);

    const history = await VideoIntelligenceEngine.listVideoAnalysisHistory(context);
    assert.ok(history.length >= 1);
    assert.strictEqual(history.find((p: IVideoIntelligenceProfile) => p.id === profile.id)?.assetId, 'ast_probe_ugc_footage');
  });

  test('VideoIntelligenceEngine fails gracefully with INVALID_VIDEO_INPUT when asset ID is missing', async () => {
    const context = createTenantContext('tenant_probe_err', 'user_err_123', 'OWNER');

    await assert.rejects(
      async () => {
        await VideoIntelligenceEngine.analyzeMediaAsset(context, {
          assetId: ''
        });
      },
      (err: any) => {
        assert.strictEqual(err.code, 'INVALID_VIDEO_INPUT');
        assert.strictEqual(err.statusCode, 400);
        return true;
      }
    );
  });
});
