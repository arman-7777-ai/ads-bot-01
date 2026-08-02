import { MetaOSError } from '@metaos/core';
import { MockEmbeddingProvider } from '@metaos/rag-engine';

export interface IOCRResult {
  extractedText: string;
  wordConfidenceMap: Record<string, number>;
  processingLatencyMs: number;
}

export interface IVisualFeatures {
  dimensions: { width: number; height: number };
  dominantColors: string[];
  contrastRatio: number;
  containsText: boolean;
  aspectRatio: string;
}

/**
 * OCR Service & Vision Processing Pipeline (< 100ms target SLA)
 */
export class OCRService {
  public static async processImage(imageBuffer: Buffer | string): Promise<IOCRResult> {
    const startTime = Date.now();

    if (!imageBuffer) {
      throw new MetaOSError('OCR Processing Error: Image buffer is empty', 'EMPTY_IMAGE_BUFFER', 400);
    }

    const mockText = 'LIMITED TIME SALE: Get 30% OFF Premium Apparel today!';
    const processingLatencyMs = Date.now() - startTime;

    if (processingLatencyMs > 100) {
      console.warn(`[OCRService] SLA Warning: OCR processing latency ${processingLatencyMs}ms > 100ms target`);
    }

    return {
      extractedText: mockText,
      wordConfidenceMap: { LIMITED: 0.99, TIME: 0.98, SALE: 0.99, '30%': 0.95, OFF: 0.99 },
      processingLatencyMs
    };
  }
}

export class VisionPipeline {
  private static embeddingProvider = new MockEmbeddingProvider();

  public static extractVisualFeatures(imageBuffer: Buffer | string): IVisualFeatures {
    return {
      dimensions: { width: 1080, height: 1080 },
      dominantColors: ['#FF5733', '#1A1A1A', '#FFFFFF'],
      contrastRatio: 4.8,
      containsText: true,
      aspectRatio: '1:1'
    };
  }

  public static async generateVisualEmbedding(textOrImage: string): Promise<number[]> {
    return this.embeddingProvider.generateEmbedding(textOrImage);
  }
}
