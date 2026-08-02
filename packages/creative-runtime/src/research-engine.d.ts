import { ITenantContext } from '@metaos/core';
import { IProductResearchInput, ICreativeResearchReport } from './types.js';
export declare class CreativeResearchEngine {
    static executeResearchPipeline(context: ITenantContext, input: IProductResearchInput): Promise<ICreativeResearchReport>;
    static getResearchReport(context: ITenantContext, reportId: string): Promise<ICreativeResearchReport | null>;
    static listResearchHistory(context: ITenantContext): Promise<ICreativeResearchReport[]>;
}
