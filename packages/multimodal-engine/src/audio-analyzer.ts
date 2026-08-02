import { MetaOSError } from '@metaos/core';

export interface ITranscriptSegment {
  speaker: string;
  startTimeSec: number;
  endTimeSec: number;
  text: string;
}

export interface IAudioAnalysisResult {
  assetId: string;
  fullTranscript: string;
  durationSec: number;
  segments: ITranscriptSegment[];
}

/**
 * Audio Transcript Analyzer
 */
export class AudioTranscriptAnalyzer {
  public static analyzeTranscript(assetId: string, rawText: string): IAudioAnalysisResult {
    if (!rawText) {
      throw new MetaOSError('Audio Transcript Error: Empty text provided', 'EMPTY_TRANSCRIPT', 400);
    }

    return {
      assetId,
      fullTranscript: rawText,
      durationSec: 30.0,
      segments: [
        { speaker: 'Speaker 1', startTimeSec: 0.0, endTimeSec: 15.0, text: rawText.slice(0, 50) },
        { speaker: 'Speaker 2', startTimeSec: 15.0, endTimeSec: 30.0, text: rawText.slice(50) }
      ]
    };
  }
}
