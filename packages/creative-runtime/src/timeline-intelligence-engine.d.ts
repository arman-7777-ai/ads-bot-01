import { ITenantContext } from '@metaos/core';
import { ITimelineInput, ITimelineEngineResult } from './types.js';
export declare class TimelineIntelligenceEngine {
    static generateTimelineBlueprints(context: ITenantContext, input: ITimelineInput): Promise<ITimelineEngineResult>;
    static getTimelineBlueprint(context: ITenantContext, id: string): Promise<ITimelineEngineResult | null>;
    static listTimelineHistory(context: ITenantContext): Promise<ITimelineEngineResult[]>;
}
