import { ITenantContext, MetaOSError } from '@metaos/core';
import { OCRService, VisionPipeline, IOCRResult, IVisualFeatures } from './ocr-vision.js';
import { PlaywrightAdapter, IHeadlessBrowserAdapter, IScreenshotResult, IDOMSnapshotResult } from './browser-adapter.js';
import { LandingPageAuditor, ILandingPageAuditReport } from './landing-page-auditor.js';

export interface IStructuredPerceptionModel {
  assetId: string;
  tenantId: string;
  correlationId: string;
  assetType: 'IMAGE' | 'VIDEO_KEYFRAME' | 'LANDING_PAGE' | 'AUDIO';
  processingTimestamp: string;
  ocrOutput?: IOCRResult;
  visualFeatures?: IVisualFeatures;
  embeddingRef?: number[];
  screenshot?: IScreenshotResult;
  domSnapshot?: IDOMSnapshotResult;
  landingPageAudit?: ILandingPageAuditReport;
  confidenceScore: number;
}

/**
 * Multimodal Perception Manager Facade
 * Normalizes raw vision, browser, and OCR outputs into structured perception models.
 */
export class PerceptionManager {
  private static defaultBrowserAdapter: IHeadlessBrowserAdapter = new PlaywrightAdapter();

  public static async perceiveImage(
    context: ITenantContext,
    assetId: string,
    imageBuffer: Buffer | string
  ): Promise<IStructuredPerceptionModel> {
    this.validateContext(context);

    const ocrOutput = await OCRService.processImage(imageBuffer);
    const visualFeatures = VisionPipeline.extractVisualFeatures(imageBuffer);
    const embeddingRef = await VisionPipeline.generateVisualEmbedding(ocrOutput.extractedText);

    return {
      assetId,
      tenantId: context.tenantId,
      correlationId: context.correlationId,
      assetType: 'IMAGE',
      processingTimestamp: new Date().toISOString(),
      ocrOutput,
      visualFeatures,
      embeddingRef,
      confidenceScore: 0.98
    };
  }

  public static async perceiveLandingPage(
    context: ITenantContext,
    assetId: string,
    url: string
  ): Promise<IStructuredPerceptionModel> {
    this.validateContext(context);

    const screenshot = await this.defaultBrowserAdapter.captureScreenshot(url);
    const domSnapshot = await this.defaultBrowserAdapter.extractDOMSnapshot(url);
    const landingPageAudit = LandingPageAuditor.auditLandingPage(domSnapshot);

    return {
      assetId,
      tenantId: context.tenantId,
      correlationId: context.correlationId,
      assetType: 'LANDING_PAGE',
      processingTimestamp: new Date().toISOString(),
      screenshot,
      domSnapshot,
      landingPageAudit,
      confidenceScore: 0.95
    };
  }

  private static validateContext(context: ITenantContext): void {
    if (!context || !context.tenantId) {
      throw new MetaOSError('Perception Blocked: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }
  }
}
