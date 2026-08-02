import { ChildProcess } from 'node:child_process';
import { ITenantContext } from '@metaos/core';
import { IRenderInput, IRenderJobResult, IRenderedVariant, ICreativeScores, IEditingProject } from './types.js';
export declare class FFmpegProcessManager {
    private static activeProcesses;
    static registerProcess(jobId: string, proc: ChildProcess): void;
    static cancelProcess(jobId: string): boolean;
    static unregisterProcess(jobId: string): void;
}
export declare class ProgressTracker {
    static parseProgress(stderrData: string, totalDurationSeconds: number): number;
}
export declare class RenderErrorHandler {
    static handleExit(code: number | null, stderrLogs: string[]): void;
}
export declare class RenderCleanupManager {
    static removeFileQuietly(filePath: string): void;
}
export declare class NativeFFmpegExecutor {
    static detectEncoder(): string;
    static executeRender(jobId: string, outputFilePath: string, params: {
        inputFilePath?: string;
        resolution: string;
        fps: number;
        durationSeconds: number;
        captionText?: string;
    }): Promise<{
        success: boolean;
        durationSeconds: number;
        outputSizeBytes: number;
        resolvedInputPath: string;
        ffmpegCommand: string;
    }>;
}
export declare class RemotionAdapter {
    static generateRemotionConfig(project: IEditingProject): Record<string, unknown>;
}
export declare class QualityEngine {
    static evaluateRenderQuality(index: number): ICreativeScores;
}
export declare class ThumbnailEngine {
    static generateThumbnails(variantId: string): {
        thumbnailUrl: string;
        gifPreviewUrl: string;
    };
}
export declare class ExportEngine {
    static buildExportUrls(projectId: string): IRenderJobResult['exportFormats'];
}
export declare class RenderWorker {
    static processRenderTask(jobId: string, project: IEditingProject, variantName: string, resolution: string, fps: number): Promise<{
        filePath: string;
        sizeBytes: number;
        ffmpegCommand?: string;
    }>;
}
export declare class RenderEngine {
    static executeRenderPipeline(context: ITenantContext, input: IRenderInput): Promise<IRenderJobResult>;
    static getRenderJobResult(context: ITenantContext, id: string): Promise<IRenderJobResult | null>;
    static listRenderHistory(context: ITenantContext): Promise<IRenderJobResult[]>;
    static getRenderVariants(context: ITenantContext, id: string): Promise<IRenderedVariant[]>;
}
