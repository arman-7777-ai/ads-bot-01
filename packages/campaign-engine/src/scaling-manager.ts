import { MetaOSError } from '@metaos/core';

export interface IScalingProposal {
  campaignId: string;
  currentBudget: number;
  proposedBudget: number;
  scalingType: 'VERTICAL_BUDGET' | 'HORIZONTAL_DUPLICATION';
  passedSafetyGuard: boolean;
  guardReason?: string;
}

/**
 * Scaling Operations Manager & Safety Stop-Loss Guard
 */
export class ScalingOperationsManager {
  private static readonly MAX_DAILY_INCREASE_PCT = 50.0; // Max 50% increase ceiling

  public static proposeVerticalScaling(
    campaignId: string,
    currentBudget: number,
    targetIncreasePct: number
  ): IScalingProposal {
    if (currentBudget <= 0) {
      throw new MetaOSError('Scaling Error: Current budget must be > 0', 'INVALID_BUDGET', 400);
    }

    if (targetIncreasePct > this.MAX_DAILY_INCREASE_PCT) {
      return {
        campaignId,
        currentBudget,
        proposedBudget: currentBudget,
        scalingType: 'VERTICAL_BUDGET',
        passedSafetyGuard: false,
        guardReason: `Stop-Loss Guard Violation: Requested increase ${targetIncreasePct}% exceeds ceiling of ${this.MAX_DAILY_INCREASE_PCT}%`
      };
    }

    const proposedBudget = parseFloat((currentBudget * (1 + targetIncreasePct / 100)).toFixed(2));
    return {
      campaignId,
      currentBudget,
      proposedBudget,
      scalingType: 'VERTICAL_BUDGET',
      passedSafetyGuard: true
    };
  }
}
