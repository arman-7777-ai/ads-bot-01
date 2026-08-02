export interface IReflectionResult {
  needsRevision: boolean;
  critiqueSummary: string;
  suggestedRevisions?: string;
}

/**
 * Self-Reflection Engine for automated response critique & revision decisions
 */
export class SelfReflectionLoop {
  private static readonly CONFIDENCE_REVISION_THRESHOLD = 0.70;

  public static reflect(
    rawResponse: string,
    compositeConfidenceScore: number,
    violations: string[]
  ): IReflectionResult {
    if (violations.length > 0) {
      return {
        needsRevision: true,
        critiqueSummary: `Safety Violation Detected: ${violations.join('; ')}`,
        suggestedRevisions: 'Remove prohibited claims and sanitize text.'
      };
    }

    if (compositeConfidenceScore < this.CONFIDENCE_REVISION_THRESHOLD) {
      return {
        needsRevision: true,
        critiqueSummary: `Low Confidence Score (${compositeConfidenceScore} < ${this.CONFIDENCE_REVISION_THRESHOLD}): Response lacks verified ground truth citations.`,
        suggestedRevisions: 'Attach verified source citations and remove ungrounded metric claims.'
      };
    }

    return {
      needsRevision: false,
      critiqueSummary: `Self-Reflection Passed: Composite confidence ${compositeConfidenceScore} satisfies quality bar.`
    };
  }
}
