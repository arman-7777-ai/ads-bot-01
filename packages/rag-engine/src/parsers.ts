import { MetaOSError } from '@metaos/core';

export interface IDocumentParsedResult {
  title: string;
  rawText: string;
  fileType: 'TXT' | 'MARKDOWN' | 'CSV' | 'DOCX' | 'PDF';
  characterCount: number;
  wordCount: number;
  metadata: Record<string, unknown>;
}

export class DocumentParserRegistry {
  public static async parse(fileContent: string | Buffer, fileType: IDocumentParsedResult['fileType'], fileName: string): Promise<IDocumentParsedResult> {
    if (!fileContent) {
      throw new MetaOSError(`Document Parser Error: Content for '${fileName}' is empty`, 'EMPTY_DOCUMENT', 400);
    }

    const text = typeof fileContent === 'string' ? fileContent : fileContent.toString('utf8');
    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

    return {
      title: fileName,
      rawText: text,
      fileType,
      characterCount: text.length,
      wordCount,
      metadata: {
        parsedAt: new Date().toISOString(),
        fileName
      }
    };
  }
}
