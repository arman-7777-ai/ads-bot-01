export interface ITextChunk {
  chunkIndex: number;
  content: string;
  startCharIndex: number;
  endCharIndex: number;
  tokenCount: number;
}

export interface IChunkerOptions {
  chunkSizeTokens?: number; // Target ~500 tokens (~2000 chars)
  overlapTokens?: number; // Overlap ~50 tokens (~200 chars)
}

/**
 * Deterministic Sliding Window Text Chunker with Overlap Strategy
 */
export class TextChunker {
  public static chunk(text: string, options: IChunkerOptions = {}): ITextChunk[] {
    const chunkSize = (options.chunkSizeTokens || 500) * 4; // Approx 4 chars/token
    const overlap = (options.overlapTokens || 50) * 4;

    if (!text || text.trim().length === 0) return [];

    const chunks: ITextChunk[] = [];
    let startIndex = 0;
    let chunkIndex = 0;

    while (startIndex < text.length) {
      const endIndex = Math.min(startIndex + chunkSize, text.length);
      const content = text.slice(startIndex, endIndex).trim();

      if (content.length > 0) {
        chunks.push({
          chunkIndex,
          content,
          startCharIndex: startIndex,
          endCharIndex: endIndex,
          tokenCount: Math.ceil(content.length / 4)
        });
        chunkIndex++;
      }

      if (endIndex >= text.length) break;
      startIndex += chunkSize - overlap;
    }

    return chunks;
  }
}
