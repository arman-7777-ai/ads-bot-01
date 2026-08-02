import { ITenantContext } from '@metaos/core';
import { IEditingInput, IEditingProject, ICaptionConfig, ITransitionConfig, IMotionConfig, IAudioConfig, IColorConfig, IMusicConfig, IEffectConfig, IExportProjectAdapterFormat, ITimelineBlueprint } from './types.js';
export declare class SceneAssembler {
    static assembleClips(blueprint: ITimelineBlueprint): {
        trimmedStart: number;
        trimmedEnd: number;
        isSeamless: boolean;
        clipId: string;
        sceneId: string;
        sourceAssetId: string;
        startTime: number;
        endTime: number;
        duration: number;
        playbackSpeed: number;
        zoom: number;
        crop: string;
        transition: "CUT" | "DISSOLVE" | "ZOOM_IN" | "FADE" | "SWIPE";
        captionReference?: string;
        musicMarker?: string;
        ctaMarker?: string;
        qualityScore: number;
        storyContribution: "HOOK" | "PROBLEM" | "SOLUTION" | "DEMO" | "CTA";
    }[];
}
export declare class CaptionEngine {
    static buildCaptionConfig(brandColor?: string): ICaptionConfig;
}
export declare class TransitionEngine {
    static buildTransitionConfig(): ITransitionConfig;
}
export declare class MotionEngine {
    static buildMotionConfig(): IMotionConfig;
}
export declare class AudioEngine {
    static buildAudioConfig(): IAudioConfig;
}
export declare class ColorEngine {
    static buildColorConfig(brandColor?: string): IColorConfig;
}
export declare class MusicEngine {
    static buildMusicConfig(): IMusicConfig;
}
export declare class EffectsEngine {
    static buildEffectConfigs(): IEffectConfig[];
}
export declare class ExportProjectBuilder {
    static buildExportAdapters(blueprint: ITimelineBlueprint, caption: ICaptionConfig, color: IColorConfig): Record<IExportProjectAdapterFormat, Record<string, unknown>>;
}
export declare class EditingEngine {
    static generateEditingProject(context: ITenantContext, input: IEditingInput): Promise<IEditingProject>;
    static getEditingProject(context: ITenantContext, id: string): Promise<IEditingProject | null>;
    static listEditingHistory(context: ITenantContext): Promise<IEditingProject[]>;
}
