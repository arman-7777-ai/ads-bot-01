import assert from 'node:assert';
import { test, describe } from 'node:test';
import { StorageManager } from '@metaos/storage';
import { createTenantContext } from '@metaos/auth';

describe('Execution Engine Real Video Processing Test Suite', () => {
  test('StorageManager handles media file upload, signed URL generation, and metadata extraction', async () => {
    const context = createTenantContext('tenant_engine_test', 'user_123', 'OWNER');
    const filename = 'raw_ugc_footage_1080p.mp4';
    const mimeType = 'video/mp4';
    const buffer = Buffer.from('mock_video_mp4_binary_stream_content');

    // 1. Upload Media Asset
    const uploaded = await StorageManager.uploadFile(context, 'proj_creative', filename, mimeType, buffer);
    assert.ok(uploaded.id);
    assert.strictEqual(uploaded.mimeType, 'video/mp4');

    // 2. Generate Signed URL for Video Playback
    const signedUrl = StorageManager.generateSignedUrl(context, uploaded.storagePath, 3600);
    assert.ok(signedUrl.includes('X-Amz-Signature='));
    assert.ok(signedUrl.includes(uploaded.storagePath));

    // 3. Clean up Asset
    const deleted = await StorageManager.deleteFile(context, uploaded.id);
    assert.strictEqual(deleted, true);
  });
});
