import { ITenantContext } from '@metaos/core';
import { IPublishInput, IExperimentInput, IPublishingResult, IPerformanceMetrics, IWinnerRecord, IOptimizationRecommendation, IRenderJobResult } from './types.js';
export declare class AutomationScheduler {
    static scheduleLaunch(timeString?: string): string;
}
export declare class PerformanceCollector {
    static collectMetrics(variantId: string): IPerformanceMetrics;
}
export declare class WinnerDetectionEngine {
    static detectWinningVariant(renderResult: IRenderJobResult): IWinnerRecord;
}
export declare class OptimizationEngine {
    static generateRecommendations(winner: IWinnerRecord): IOptimizationRecommendation[];
}
export declare class ScalingEngine {
    static executeBudgetScale(context: ITenantContext, campaignId: string, currentBudget: number): Promise<number>;
}
export declare class CreativeDNAUpdater {
    static retrainDna(context: ITenantContext, winner: IWinnerRecord): Promise<void>;
}
export declare class LearningEngine {
    static persistLearningHistory(context: ITenantContext, winner: IWinnerRecord): Promise<void>;
}
export declare class CreativeRankingEngine {
    static rankVariants(variants: IRenderJobResult['variants']): IRenderJobResult['variants'];
}
export declare class ExperimentEngine {
    static createABTest(context: ITenantContext, input: IExperimentInput): Promise<Record<string, unknown>>;
}
export declare class PublishingEngine {
    static publishCreatives(context: ITenantContext, input: IPublishInput): Promise<IPublishingResult>;
    static getPublishingResult(context: ITenantContext, id: string): Promise<IPublishingResult | null>;
    static listPublishingHistory(context: ITenantContext): Promise<IPublishingResult[]>;
}
