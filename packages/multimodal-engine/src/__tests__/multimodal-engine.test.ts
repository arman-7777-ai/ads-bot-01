import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { OCRService, VisionPipeline } from '../ocr-vision.js';
import { PlaywrightAdapter, PuppeteerAdapter } from '../browser-adapter.js';
import { LandingPageAuditor } from '../landing-page-auditor.js';
import { AudioTranscriptAnalyzer } from '../audio-analyzer.js';
import { PerceptionManager } from '../perception-manager.js';
import { ITenantContext } from '@metaos/core';

describe('Enterprise Multimodal Perception Platform Suite', () => {
  const ctx: ITenantContext = { tenantId: 'tenant_acme', userId: 'u1', userRole: 'ADMIN', correlationId: 'c_multi_1' };

  it('OCRService extracts text from image buffer under 100ms SLA', async () => {
    const res = await OCRService.processImage(Buffer.from('test_image_data'));

    assert.ok(res.extractedText.includes('LIMITED TIME SALE'));
    assert.ok(res.processingLatencyMs < 100, `Target < 100ms OCR SLA missed: ${res.processingLatencyMs}ms`);
  });

  it('VisionPipeline extracts visual features and generates embeddings', async () => {
    const features = VisionPipeline.extractVisualFeatures('test_img');
    const vec = await VisionPipeline.generateVisualEmbedding('test_img');

    assert.equal(features.dimensions.width, 1080);
    assert.equal(vec.length, 1536);
  });

  it('PlaywrightAdapter captures screenshot < 250ms SLA and extracts DOM < 100ms SLA', async () => {
    const adapter = new PlaywrightAdapter();

    const shot = await adapter.captureScreenshot('https://example.com/product');
    const dom = await adapter.extractDOMSnapshot('https://example.com/product');

    assert.ok(shot.captureLatencyMs < 250, `Target < 250ms screenshot SLA missed: ${shot.captureLatencyMs}ms`);
    assert.ok(dom.extractionLatencyMs < 100, `Target < 100ms DOM SLA missed: ${dom.extractionLatencyMs}ms`);
    assert.ok(dom.rawHTML.includes('Product Landing Page'));
  });

  it('LandingPageAuditor evaluates CTA, SSL, and mobile responsive score', () => {
    const dom = {
      url: 'https://example.com',
      pageTitle: 'Store',
      rawHTML: '<html><body><button id="buy">Buy</button></body></html>',
      textContext: 'Buy',
      extractionLatencyMs: 10
    };

    const audit = LandingPageAuditor.auditLandingPage(dom);

    assert.equal(audit.hasCallToAction, true);
    assert.equal(audit.hasSSL, true);
    assert.equal(audit.complianceFlags.length, 0);
  });

  it('AudioTranscriptAnalyzer parses transcript segments with timestamps', () => {
    const analysis = AudioTranscriptAnalyzer.analyzeTranscript('asset_101', 'Welcome to our product demonstration video!');

    assert.equal(analysis.assetId, 'asset_101');
    assert.equal(analysis.segments.length, 2);
  });

  it('PerceptionManager normalizes image and landing page inputs into structured perception models', async () => {
    const imgModel = await PerceptionManager.perceiveImage(ctx, 'img_1', Buffer.from('img_data'));
    const pageModel = await PerceptionManager.perceiveLandingPage(ctx, 'page_1', 'https://example.com/product');

    assert.equal(imgModel.assetType, 'IMAGE');
    assert.equal(imgModel.tenantId, 'tenant_acme');
    assert.ok(imgModel.ocrOutput !== undefined);

    assert.equal(pageModel.assetType, 'LANDING_PAGE');
    assert.ok(pageModel.domSnapshot !== undefined);
  });
});
