export interface ICitationMetadata {
  documentId: string;
  documentTitle: string;
  chunkId: string;
  pageNumber?: number;
  confidenceScore: number;
}

/**
 * Citation Builder & Source Attribution Formatter
 */
export class CitationBuilder {
  public static buildCitationBadge(meta: ICitationMetadata): string {
    return `[Source: ${meta.documentTitle} (Chunk #${meta.chunkId}) - Score: ${(meta.confidenceScore * 100).toFixed(1)}%]`;
  }

  public static attachCitationsToContext(contextChunks: { content: string; metadata: ICitationMetadata }[]): string {
    return contextChunks
      .map((c) => `${c.content}\n${this.buildCitationBadge(c.metadata)}`)
      .join('\n\n---\n\n');
  }
}
