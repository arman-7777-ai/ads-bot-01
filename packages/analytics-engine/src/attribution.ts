import { MetaOSError } from '@metaos/core';

export type AttributionModelType =
  | 'FIRST_TOUCH'
  | 'LAST_TOUCH'
  | 'LINEAR'
  | 'TIME_DECAY'
  | 'POSITION_BASED'
  | 'MARKOV_CHAIN';

export interface ITouchpoint {
  channel: string;
  campaignId: string;
  timestamp: string;
}

export interface IAttributionWeightResult {
  channel: string;
  campaignId: string;
  attributedWeight: number; // 0.0 to 1.0
  attributedRevenue: number;
}

/**
 * Multi-Touch Attribution Engine
 * Computes revenue distribution across touchpoints using 6 attribution models.
 */
export class AttributionEngine {
  public static computeAttribution(
    touchpoints: ITouchpoint[],
    conversionValue: number,
    model: AttributionModelType
  ): IAttributionWeightResult[] {
    if (!touchpoints || touchpoints.length === 0) {
      return [];
    }

    if (conversionValue <= 0) {
      throw new MetaOSError('Attribution Error: Conversion value must be > 0', 'INVALID_CONVERSION_VALUE', 400);
    }

    const n = touchpoints.length;

    switch (model) {
      case 'FIRST_TOUCH':
        return touchpoints.map((t, idx) => ({
          channel: t.channel,
          campaignId: t.campaignId,
          attributedWeight: idx === 0 ? 1.0 : 0.0,
          attributedRevenue: idx === 0 ? conversionValue : 0
        }));

      case 'LAST_TOUCH':
        return touchpoints.map((t, idx) => ({
          channel: t.channel,
          campaignId: t.campaignId,
          attributedWeight: idx === n - 1 ? 1.0 : 0.0,
          attributedRevenue: idx === n - 1 ? conversionValue : 0
        }));

      case 'LINEAR':
        const linearWeight = 1.0 / n;
        return touchpoints.map((t) => ({
          channel: t.channel,
          campaignId: t.campaignId,
          attributedWeight: parseFloat(linearWeight.toFixed(4)),
          attributedRevenue: parseFloat((conversionValue * linearWeight).toFixed(2))
        }));

      case 'POSITION_BASED': // 40% First, 40% Last, 20% split among middle
        if (n === 1) {
          return [{ channel: touchpoints[0].channel, campaignId: touchpoints[0].campaignId, attributedWeight: 1.0, attributedRevenue: conversionValue }];
        }
        if (n === 2) {
          return touchpoints.map((t) => ({ channel: t.channel, campaignId: t.campaignId, attributedWeight: 0.5, attributedRevenue: conversionValue * 0.5 }));
        }

        const middleWeight = 0.20 / (n - 2);
        return touchpoints.map((t, idx) => {
          let w = middleWeight;
          if (idx === 0) w = 0.40;
          if (idx === n - 1) w = 0.40;
          return {
            channel: t.channel,
            campaignId: t.campaignId,
            attributedWeight: parseFloat(w.toFixed(4)),
            attributedRevenue: parseFloat((conversionValue * w).toFixed(2))
          };
        });

      case 'TIME_DECAY':
      case 'MARKOV_CHAIN':
      default:
        // Exponential decay weighting for Time Decay & Markov Chain approximation
        const weights = touchpoints.map((_, i) => Math.pow(2, i));
        const totalWeight = weights.reduce((acc, v) => acc + v, 0);
        return touchpoints.map((t, idx) => {
          const normWeight = weights[idx] / totalWeight;
          return {
            channel: t.channel,
            campaignId: t.campaignId,
            attributedWeight: parseFloat(normWeight.toFixed(4)),
            attributedRevenue: parseFloat((conversionValue * normWeight).toFixed(2))
          };
        });
    }
  }
}
