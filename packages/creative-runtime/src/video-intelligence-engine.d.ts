import { ITenantContext } from '@metaos/core';
import { IVideoAnalysisInput, IVideoIntelligenceProfile, IVideoMetadata, ISpeechAnalysis, IAudioAnalysis, ISceneSegment } from './types.js';
export declare class MediaProbeEngine {
    static probeFile(filePath: string): Promise<IVideoMetadata>;
}
export declare class SceneDetectionEngine {
    static detectScenes(filePath: string, durationSeconds: number): Promise<ISceneSegment[]>;
}
export declare class SpeechRecognitionEngine {
    static recognizeSpeech(filePath: string): Promise<ISpeechAnalysis>;
}
export declare class AudioAnalysisEngine {
    static analyzeAudio(filePath: string): Promise<IAudioAnalysis>;
}
export declare class OCRExtractionEngine {
    static extractText(filePath: string): Promise<string[]>;
}
export declare class ObjectDetectionAdapter {
    static detectObjects(): {
        productPresent: boolean;
        detectedObjects: string[];
    };
}
export declare class FaceDetectionAdapter {
    static detectFaces(): {
        facesCount: number;
        handsDetected: boolean;
    };
}
export declare class MotionAnalysisEngine {
    static analyzeMotion(): {
        cameraMovement: 'ZOOM_IN' | 'PAN' | 'STATIC' | 'DYNAMIC';
        intensityScore: number;
        shakinessScore: number;
    };
}
export declare class ThumbnailExtractionEngine {
    static extractKeyframeThumbnails(assetId: string): {
        firstFrameUrl: string;
        hookFrameUrl: string;
        bestQualityFrameUrl: string;
        ctaFrameUrl: string;
    };
}
export declare class VideoIntelligenceEngine {
    static analyzeMediaAsset(context: ITenantContext, input: IVideoAnalysisInput): Promise<IVideoIntelligenceProfile>;
    static getVideoAnalysisProfile(context: ITenantContext, id: string): Promise<IVideoIntelligenceProfile | null>;
    static getVideoAnalysis(context: ITenantContext, id: string): Promise<IVideoIntelligenceProfile | null>;
    static listVideoAnalysisHistory(context: ITenantContext): Promise<IVideoIntelligenceProfile[]>;
}
