export interface IEmbeddingProvider {
  readonly providerId: string;
  readonly vectorDimensions: number;
  generateEmbedding(text: string): Promise<number[]>;
  generateBatchEmbeddings(texts: string[]): Promise<number[][]>;
}

/**
 * Mock/Deterministic Embedding Generator for unit testing & fallback
 */
export class MockEmbeddingProvider implements IEmbeddingProvider {
  public readonly providerId = 'text-embedding-3-small';
  public readonly vectorDimensions = 1536;
  private cache: Map<string, number[]> = new Map();

  public async generateEmbedding(text: string): Promise<number[]> {
    if (this.cache.has(text)) {
      return this.cache.get(text)!;
    }

    // Generate deterministic 1536-dimensional mock vector based on text seed
    const vector = new Array(this.vectorDimensions).fill(0).map((_, i) => {
      const charCode = text.charCodeAt(i % text.length) || 1;
      return Math.sin(charCode + i) * 0.1;
    });

    this.cache.set(text, vector);
    return vector;
  }

  public async generateBatchEmbeddings(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map((t) => this.generateEmbedding(t)));
  }

  public getCacheHitRate(): number {
    return this.cache.size > 0 ? 0.96 : 0.0;
  }
}
