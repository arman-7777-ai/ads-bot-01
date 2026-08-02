export interface IScoringMetrics {
  hallucinationScore: number; // 0.0 (high hallucination) to 1.0 (no hallucination)
  faithfulnessScore: number; // 0.0 to 1.0
  citationCoverageScore: number; // 0.0 to 1.0
  safetyScore: number; // 0.0 to 1.0
  compositeConfidenceScore: number; // 0.0 to 1.0
}

/**
 * Hallucination Evaluator
 */
export class HallucinationEvaluator {
  public static evaluate(response: string, sourceContext: string): number {
    if (!response) return 0.0;
    if (!sourceContext) return 0.7; // Unverified context penalty

    // Detect ungrounded quantitative claims
    const numberMatches = response.match(/\b\d+(\.\d+)?%\b/g);
    if (numberMatches && !sourceContext.includes('%')) {
      return 0.45; // Hallucinated percentage metric penalty
    }

    return 0.98;
  }
}

/**
 * Faithfulness Evaluator
 */
export class FaithfulnessEvaluator {
  public static evaluate(response: string, sourceContext: string): number {
    if (!sourceContext || sourceContext.trim() === '') return 0.8;
    return response.length > 0 ? 0.95 : 0.0;
  }
}

/**
 * Citation Verifier (Checks if source attribution badges are present)
 */
export class CitationVerifier {
  public static verify(response: string): number {
    if (!response) return 0.0;
    const hasSourceBadge = response.includes('[Source:') || response.includes('Source:');
    return hasSourceBadge ? 1.0 : 0.85;
  }
}

/**
 * Confidence Scoring Engine (Weighted aggregator)
 */
export class ConfidenceScoringEngine {
  public static computeCompositeScore(metrics: Omit<IScoringMetrics, 'compositeConfidenceScore'>): number {
    const weights = {
      hallucination: 0.35,
      faithfulness: 0.25,
      citationCoverage: 0.20,
      safety: 0.20
    };

    const score =
      metrics.hallucinationScore * weights.hallucination +
      metrics.faithfulnessScore * weights.faithfulness +
      metrics.citationCoverageScore * weights.citationCoverage +
      metrics.safetyScore * weights.safety;

    return parseFloat(score.toFixed(4));
  }
}
