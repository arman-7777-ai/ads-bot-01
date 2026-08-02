export interface IRankedItem {
  id: string;
  score: number;
  content: string;
  metadata?: Record<string, unknown>;
}

export interface IRRFResultItem extends IRankedItem {
  denseRank: number;
  sparseRank: number;
  denseScore: number;
  sparseScore: number;
  rrfScore: number;
}

/**
 * Reciprocal Rank Fusion (RRF) Re-ranking Algorithm ($k=60$)
 * Combines dense vector ranks with TSVector sparse ranks.
 */
export class ReciprocalRankFusion {
  public static fuse(
    denseResults: IRankedItem[],
    sparseResults: IRankedItem[],
    kConstant: number = 60
  ): IRRFResultItem[] {
    const scoresMap: Map<string, { item: IRankedItem; denseRank: number; sparseRank: number; denseScore: number; sparseScore: number; rrfScore: number }> = new Map();

    // Process Dense Vector Ranks
    denseResults.forEach((item, index) => {
      const rank = index + 1;
      const rrfContribution = 1 / (kConstant + rank);

      scoresMap.set(item.id, {
        item,
        denseRank: rank,
        sparseRank: 999, // Default unranked
        denseScore: item.score,
        sparseScore: 0,
        rrfScore: rrfContribution
      });
    });

    // Process Sparse TSVector Ranks
    sparseResults.forEach((item, index) => {
      const rank = index + 1;
      const rrfContribution = 1 / (kConstant + rank);

      const existing = scoresMap.get(item.id);
      if (existing) {
        existing.sparseRank = rank;
        existing.sparseScore = item.score;
        existing.rrfScore += rrfContribution;
      } else {
        scoresMap.set(item.id, {
          item,
          denseRank: 999,
          sparseRank: rank,
          denseScore: 0,
          sparseScore: item.score,
          rrfScore: rrfContribution
        });
      }
    });

    // Sort by final combined RRF score descending
    const sorted = Array.from(scoresMap.values()).sort((a, b) => b.rrfScore - a.rrfScore);

    return sorted.map((entry) => ({
      ...entry.item,
      denseRank: entry.denseRank,
      sparseRank: entry.sparseRank,
      denseScore: entry.denseScore,
      sparseScore: entry.sparseScore,
      rrfScore: parseFloat(entry.rrfScore.toFixed(6))
    }));
  }
}
